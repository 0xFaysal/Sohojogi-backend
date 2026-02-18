/**
 * Common Chat Service
 * ====================
 * Business logic for real-time chat between all user types
 *
 * Participants: USER, SHOP, BANK, ADMIN
 *
 * Features:
 * - Start/get conversation
 * - Send messages with attachments
 * - Real-time message delivery via Socket.io
 * - Block/unblock participants
 * - Typing indicators
 * - Read receipts
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");
const socketService = require("../../../services/socket.service");

// Participant types enum
const PARTICIPANT_TYPES = {
    USER: "USER",
    SHOP: "SHOP",
    BANK: "BANK",
    ADMIN: "ADMIN",
};

// Message types enum
const MESSAGE_TYPES = {
    TEXT: "TEXT",
    IMAGE: "IMAGE",
    FILE: "FILE",
    VOICE: "VOICE",
    SYSTEM: "SYSTEM",
};

class ChatService {
    /**
     * ==========================================
     * CONVERSATION MANAGEMENT
     * ==========================================
     */

    /**
     * Get or create conversation between two participants
     * Can be called by any participant type
     */
    async getOrCreateConversation(
        initiatorType,
        initiatorId,
        targetType,
        targetId,
    ) {
        try {
            // Validate participants
            await this._validateParticipant(initiatorType, initiatorId);
            const targetInfo = await this._validateAndGetParticipantInfo(
                targetType,
                targetId,
            );

            // Ensure participant order consistency (for deduplication)
            const [p1Type, p1Id, p2Type, p2Id] = this._orderParticipants(
                initiatorType,
                initiatorId,
                targetType,
                targetId,
            );

            // Check for existing conversation
            let conversation = await db.oneOrNone(
                `SELECT c.*
         FROM conversations c
         WHERE c.participant1_type = $1 
           AND c.participant1_id = $2
           AND c.participant2_type = $3
           AND c.participant2_id = $4`,
                [p1Type, p1Id, p2Type, p2Id],
            );

            if (!conversation) {
                // Create new conversation
                conversation = await db.one(
                    `INSERT INTO conversations (
            participant1_type, participant1_id,
            participant2_type, participant2_id,
            created_at, updated_at
          ) VALUES ($1, $2, $3, $4, NOW(), NOW())
          RETURNING *`,
                    [p1Type, p1Id, p2Type, p2Id],
                );
            }

            // Determine who is the "other" participant from initiator's perspective
            const isInitiatorP1 =
                conversation.participant1_type === initiatorType &&
                conversation.participant1_id === initiatorId;

            const unreadCount = isInitiatorP1
                ? conversation.participant1_unread
                : conversation.participant2_unread;

            return {
                conversation_id: conversation.id,
                participant: {
                    type: targetType,
                    id: targetId,
                    name: targetInfo.name,
                    avatar: targetInfo.avatar,
                },
                unread_count: unreadCount || 0,
                last_message_at: conversation.last_message_at,
                is_active: conversation.is_active,
            };
        } catch (error) {
            logger.error("Error getting/creating conversation:", error);
            throw error;
        }
    }

    /**
     * Get all conversations for a participant
     */
    async getConversations(
        participantType,
        participantId,
        filters = {},
        limit = 20,
        offset = 0,
    ) {
        try {
            const {
                filterType,
                hasUnread,
                sortBy = "last_message_at",
                sortOrder = "DESC",
            } = filters;

            // Conversations where this participant is either p1 or p2
            const conditions = [
                `((c.participant1_type = $1 AND c.participant1_id = $2) OR 
          (c.participant2_type = $1 AND c.participant2_id = $2))`,
            ];
            const params = [participantType, participantId];
            let paramIndex = 3;

            if (filterType) {
                conditions.push(`((c.participant1_type = $1 AND c.participant2_type = $${paramIndex}) OR 
                          (c.participant2_type = $1 AND c.participant1_type = $${paramIndex}))`);
                params.push(filterType.toUpperCase());
                paramIndex++;
            }

            if (hasUnread) {
                conditions.push(`(
          (c.participant1_type = $1 AND c.participant1_id = $2 AND c.participant1_unread > 0) OR
          (c.participant2_type = $1 AND c.participant2_id = $2 AND c.participant2_unread > 0)
        )`);
            }

            const validSortColumns = {
                last_message_at: "c.last_message_at",
                created_at: "c.created_at",
                unread: "unread_count",
            };
            const sortColumn = validSortColumns[sortBy] || "c.last_message_at";
            const order = sortOrder.toUpperCase() === "ASC" ? "ASC" : "DESC";

            params.push(limit, offset);

            const query = `
        SELECT 
          c.id,
          c.participant1_type,
          c.participant1_id,
          c.participant2_type,
          c.participant2_id,
          c.last_message_at,
          c.is_active,
          c.created_at,
          c.participant1_unread,
          c.participant2_unread,
          CASE 
            WHEN c.participant1_type = $1 AND c.participant1_id = $2 
            THEN c.participant1_unread ELSE c.participant2_unread 
          END as unread_count,
          m.message_content as last_message,
          m.message_type as last_message_type
        FROM conversations c
        LEFT JOIN messages m ON m.id = c.last_message_id
        WHERE ${conditions.join(" AND ")}
        ORDER BY ${sortColumn} ${order} NULLS LAST
        LIMIT $${paramIndex++} OFFSET $${paramIndex}
      `;

            const countQuery = `
        SELECT COUNT(*) as total FROM conversations c WHERE ${conditions.join(" AND ")}
      `;

            const totalUnreadQuery = `
        SELECT 
          COALESCE(SUM(
            CASE 
              WHEN participant1_type = $1 AND participant1_id = $2 THEN participant1_unread
              WHEN participant2_type = $1 AND participant2_id = $2 THEN participant2_unread
              ELSE 0
            END
          ), 0) as total_unread
        FROM conversations
        WHERE (participant1_type = $1 AND participant1_id = $2) OR 
              (participant2_type = $1 AND participant2_id = $2)
      `;

            const countParams = params.slice(0, -2);

            const [conversations, countResult, unreadResult] =
                await Promise.all([
                    db.manyOrNone(query, params),
                    db.one(countQuery, countParams),
                    db.one(totalUnreadQuery, [participantType, participantId]),
                ]);

            // Enrich with participant info
            const enrichedConversations = await Promise.all(
                conversations.map(async (c) => {
                    const isP1 =
                        c.participant1_type === participantType &&
                        c.participant1_id === participantId;
                    const otherType = isP1
                        ? c.participant2_type
                        : c.participant1_type;
                    const otherId = isP1
                        ? c.participant2_id
                        : c.participant1_id;

                    const otherInfo = await this._getParticipantInfo(
                        otherType,
                        otherId,
                    );

                    return {
                        id: c.id,
                        participant: {
                            type: otherType,
                            id: otherId,
                            name: otherInfo.name,
                            avatar: otherInfo.avatar,
                            is_online: this._isParticipantOnline(
                                otherType,
                                otherId,
                            ),
                        },
                        last_message: c.last_message,
                        last_message_type: c.last_message_type,
                        last_message_at: c.last_message_at,
                        unread_count: c.unread_count,
                        is_active: c.is_active,
                        created_at: c.created_at,
                    };
                }),
            );

            return {
                conversations: enrichedConversations,
                total: parseInt(countResult.total),
                total_unread: parseInt(unreadResult.total_unread),
            };
        } catch (error) {
            logger.error("Error getting conversations:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * MESSAGES
     * ==========================================
     */

    /**
     * Get messages in a conversation
     */
    async getMessages(
        participantType,
        participantId,
        conversationId,
        limit = 50,
        offset = 0,
    ) {
        try {
            // Verify participant has access
            const conversation = await this._verifyConversationAccess(
                participantType,
                participantId,
                conversationId,
            );

            const messages = await db.manyOrNone(
                `SELECT 
          id, sender_type, sender_id,
          message_type, message_content, attachments,
          is_read, read_at, created_at
        FROM messages
        WHERE conversation_id = $1 AND is_deleted = false
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3`,
                [conversationId, limit, offset],
            );

            const countResult = await db.one(
                `SELECT COUNT(*) as total FROM messages 
         WHERE conversation_id = $1 AND is_deleted = false`,
                [conversationId],
            );

            // Mark messages as read (messages not sent by this participant)
            await this._markMessagesAsRead(
                participantType,
                participantId,
                conversationId,
            );

            // Get other participant info
            const isP1 =
                conversation.participant1_type === participantType &&
                conversation.participant1_id === participantId;
            const otherType = isP1
                ? conversation.participant2_type
                : conversation.participant1_type;
            const otherId = isP1
                ? conversation.participant2_id
                : conversation.participant1_id;

            return {
                messages: messages.reverse(), // Return in chronological order
                total: parseInt(countResult.total),
                conversation: {
                    id: conversation.id,
                    participant_type: otherType,
                    participant_id: otherId,
                },
            };
        } catch (error) {
            logger.error("Error getting messages:", error);
            throw error;
        }
    }

    /**
     * Send a message
     */
    async sendMessage(senderType, senderId, conversationId, messageData) {
        try {
            const {content, type = "TEXT", attachments = null} = messageData;

            // Verify access and get conversation
            const conversation = await this._verifyConversationAccess(
                senderType,
                senderId,
                conversationId,
                true, // requireActive
            );

            // Check if blocked
            const isBlocked = await this._isBlockedInConversation(
                senderType,
                senderId,
                conversation,
            );
            if (isBlocked) {
                throw ApiError.forbidden(
                    "You cannot send messages in this conversation",
                );
            }

            // Create message
            const message = await db.one(
                `INSERT INTO messages (
          conversation_id, sender_type, sender_id,
          message_type, message_content, attachments,
          created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
        RETURNING *`,
                [
                    conversationId,
                    senderType,
                    senderId,
                    type,
                    content,
                    JSON.stringify(attachments),
                ],
            );

            // Determine recipient
            const isP1 =
                conversation.participant1_type === senderType &&
                conversation.participant1_id === senderId;
            const recipientType = isP1
                ? conversation.participant2_type
                : conversation.participant1_type;
            const recipientId = isP1
                ? conversation.participant2_id
                : conversation.participant1_id;
            const unreadColumn = isP1
                ? "participant2_unread"
                : "participant1_unread";

            // Update conversation
            await db.none(
                `UPDATE conversations 
         SET last_message_id = $1,
             last_message_at = NOW(),
             ${unreadColumn} = ${unreadColumn} + 1,
             updated_at = NOW()
         WHERE id = $2`,
                [message.id, conversationId],
            );

            // Send real-time notification via Socket.io
            this._emitNewMessage(recipientType, recipientId, {
                conversation_id: conversationId,
                message: {
                    id: message.id,
                    sender_type: senderType,
                    sender_id: senderId,
                    message_type: message.message_type,
                    message_content: message.message_content,
                    attachments: message.attachments,
                    created_at: message.created_at,
                },
            });

            // Also send a notification event (for badge/sound)
            const senderInfo = await this._getParticipantInfo(
                senderType,
                senderId,
            );
            socketService.emitNotification(recipientType, recipientId, {
                notification_type: "NEW_MESSAGE",
                title: `New message from ${senderInfo.name}`,
                message:
                    content.length > 100
                        ? content.substring(0, 100) + "..."
                        : content,
                data: {
                    conversation_id: conversationId,
                    sender_type: senderType,
                    sender_id: senderId,
                },
            });

            return {
                id: message.id,
                conversation_id: conversationId,
                sender_type: senderType,
                sender_id: senderId,
                message_type: message.message_type,
                message_content: message.message_content,
                attachments: message.attachments,
                is_read: false,
                created_at: message.created_at,
            };
        } catch (error) {
            logger.error("Error sending message:", error);
            throw error;
        }
    }

    /**
     * Send message with attachment
     */
    async sendAttachment(senderType, senderId, conversationId, attachmentData) {
        try {
            const {
                file_url,
                file_name,
                file_type,
                file_size,
                thumbnail_url = null,
            } = attachmentData;

            // Determine message type based on file type
            let messageType = MESSAGE_TYPES.FILE;
            if (file_type.startsWith("image/")) {
                messageType = MESSAGE_TYPES.IMAGE;
            } else if (file_type.startsWith("audio/")) {
                messageType = MESSAGE_TYPES.VOICE;
            }

            const attachments = [
                {
                    url: file_url,
                    name: file_name,
                    type: file_type,
                    size: file_size,
                    thumbnail: thumbnail_url,
                },
            ];

            return await this.sendMessage(
                senderType,
                senderId,
                conversationId,
                {
                    content: file_name,
                    type: messageType,
                    attachments,
                },
            );
        } catch (error) {
            logger.error("Error sending attachment:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * TYPING INDICATORS
     * ==========================================
     */

    /**
     * Emit typing indicator
     */
    async emitTyping(senderType, senderId, conversationId, isTyping) {
        try {
            const conversation = await this._verifyConversationAccess(
                senderType,
                senderId,
                conversationId,
            );

            const isP1 =
                conversation.participant1_type === senderType &&
                conversation.participant1_id === senderId;
            const recipientType = isP1
                ? conversation.participant2_type
                : conversation.participant1_type;
            const recipientId = isP1
                ? conversation.participant2_id
                : conversation.participant1_id;

            this._emitToParticipant(recipientType, recipientId, "typing", {
                conversation_id: conversationId,
                sender_type: senderType,
                sender_id: senderId,
                is_typing: isTyping,
            });

            return {success: true};
        } catch (error) {
            logger.error("Error emitting typing:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * BLOCK/UNBLOCK
     * ==========================================
     */

    /**
     * Block a participant
     */
    async blockParticipant(blockerType, blockerId, targetType, targetId) {
        try {
            // Find conversation
            const conversation = await this._findConversation(
                blockerType,
                blockerId,
                targetType,
                targetId,
            );

            if (!conversation) {
                throw ApiError.notFound("Conversation not found");
            }

            // Add to blocked list (store in user_preferences for USER, shop_settings for SHOP, etc.)
            await this._addToBlockList(
                blockerType,
                blockerId,
                targetType,
                targetId,
            );

            // Deactivate conversation
            await db.none(
                `UPDATE conversations SET is_active = false, updated_at = NOW() WHERE id = $1`,
                [conversation.id],
            );

            return {
                blocked: true,
                target_type: targetType,
                target_id: targetId,
            };
        } catch (error) {
            logger.error("Error blocking participant:", error);
            throw error;
        }
    }

    /**
     * Unblock a participant
     */
    async unblockParticipant(blockerType, blockerId, targetType, targetId) {
        try {
            // Remove from blocked list
            await this._removeFromBlockList(
                blockerType,
                blockerId,
                targetType,
                targetId,
            );

            // Reactivate conversation if exists
            const conversation = await this._findConversation(
                blockerType,
                blockerId,
                targetType,
                targetId,
            );

            if (conversation) {
                await db.none(
                    `UPDATE conversations SET is_active = true, updated_at = NOW() WHERE id = $1`,
                    [conversation.id],
                );
            }

            return {
                blocked: false,
                target_type: targetType,
                target_id: targetId,
            };
        } catch (error) {
            logger.error("Error unblocking participant:", error);
            throw error;
        }
    }

    /**
     * Get blocked list
     */
    async getBlockedList(participantType, participantId) {
        try {
            const blocked = await this._getBlockList(
                participantType,
                participantId,
            );
            return {
                blocked,
                total: blocked.length,
            };
        } catch (error) {
            logger.error("Error getting blocked list:", error);
            throw error;
        }
    }

    /**
     * ==========================================
     * PRIVATE HELPER METHODS
     * ==========================================
     */

    /**
     * Order participants consistently for deduplication
     */
    _orderParticipants(type1, id1, type2, id2) {
        const key1 = `${type1}_${id1}`;
        const key2 = `${type2}_${id2}`;

        if (key1 < key2) {
            return [type1, id1, type2, id2];
        }
        return [type2, id2, type1, id1];
    }

    /**
     * Validate participant exists
     */
    async _validateParticipant(type, id) {
        let table, column;
        switch (type) {
            case "USER":
                table = "users";
                column = "id";
                break;
            case "SHOP":
                table = "shops";
                column = "id";
                break;
            case "BANK":
                table = "banks";
                column = "id";
                break;
            case "ADMIN":
                table = "admins";
                column = "id";
                break;
            default:
                throw ApiError.badRequest("Invalid participant type");
        }

        const exists = await db.oneOrNone(
            `SELECT 1 FROM ${table} WHERE ${column} = $1`,
            [id],
        );

        if (!exists) {
            throw ApiError.notFound(`${type} not found`);
        }
    }

    /**
     * Validate participant and get info
     */
    async _validateAndGetParticipantInfo(type, id) {
        await this._validateParticipant(type, id);
        return await this._getParticipantInfo(type, id);
    }

    /**
     * Get participant info (name, avatar)
     */
    async _getParticipantInfo(type, id) {
        let result;
        switch (type) {
            case "USER":
                result = await db.oneOrNone(
                    `SELECT CONCAT(first_name, ' ', last_name) as name, profile_photo as avatar FROM users WHERE id = $1`,
                    [id],
                );
                break;
            case "SHOP":
                result = await db.oneOrNone(
                    `SELECT shop_name as name, shop_logo as avatar FROM shops WHERE id = $1`,
                    [id],
                );
                break;
            case "BANK":
                result = await db.oneOrNone(
                    `SELECT bank_name as name, bank_logo as avatar FROM banks WHERE id = $1`,
                    [id],
                );
                break;
            case "ADMIN":
                result = await db.oneOrNone(
                    `SELECT full_name as name, profile_image as avatar FROM admins WHERE id = $1`,
                    [id],
                );
                if (!result) {
                    result = {name: "SOHOJOGI Support", avatar: null};
                }
                break;
        }
        return result || {name: "Unknown", avatar: null};
    }

    /**
     * Verify conversation access
     */
    async _verifyConversationAccess(
        participantType,
        participantId,
        conversationId,
        requireActive = false,
    ) {
        const activeCondition = requireActive ? "AND c.is_active = true" : "";

        const conversation = await db.oneOrNone(
            `SELECT * FROM conversations c
       WHERE c.id = $1 
         AND ((c.participant1_type = $2 AND c.participant1_id = $3) OR 
              (c.participant2_type = $2 AND c.participant2_id = $3))
         ${activeCondition}`,
            [conversationId, participantType, participantId],
        );

        if (!conversation) {
            throw ApiError.notFound("Conversation not found or inactive");
        }

        return conversation;
    }

    /**
     * Find conversation between two participants
     */
    async _findConversation(type1, id1, type2, id2) {
        const [p1Type, p1Id, p2Type, p2Id] = this._orderParticipants(
            type1,
            id1,
            type2,
            id2,
        );

        return await db.oneOrNone(
            `SELECT * FROM conversations 
       WHERE participant1_type = $1 AND participant1_id = $2
         AND participant2_type = $3 AND participant2_id = $4`,
            [p1Type, p1Id, p2Type, p2Id],
        );
    }

    /**
     * Mark messages as read
     */
    async _markMessagesAsRead(readerType, readerId, conversationId) {
        // Mark messages not sent by this participant as read
        await db.none(
            `UPDATE messages 
       SET is_read = true, read_at = NOW()
       WHERE conversation_id = $1 
         AND (sender_type != $2 OR sender_id != $3)
         AND is_read = false`,
            [conversationId, readerType, readerId],
        );

        // Reset unread count for this participant
        const conversation = await db.oneOrNone(
            `SELECT * FROM conversations WHERE id = $1`,
            [conversationId],
        );

        if (conversation) {
            const isP1 =
                conversation.participant1_type === readerType &&
                conversation.participant1_id === readerId;
            const unreadColumn = isP1
                ? "participant1_unread"
                : "participant2_unread";

            await db.none(
                `UPDATE conversations SET ${unreadColumn} = 0, updated_at = NOW() WHERE id = $1`,
                [conversationId],
            );
        }
    }

    /**
     * Check if blocked in conversation
     */
    async _isBlockedInConversation(senderType, senderId, conversation) {
        const isP1 =
            conversation.participant1_type === senderType &&
            conversation.participant1_id === senderId;
        const otherType = isP1
            ? conversation.participant2_type
            : conversation.participant1_type;
        const otherId = isP1
            ? conversation.participant2_id
            : conversation.participant1_id;

        // Check if sender has blocked other
        const senderBlockList = await this._getBlockList(senderType, senderId);
        if (
            senderBlockList.some(
                (b) => b.type === otherType && b.id === otherId,
            )
        ) {
            return true;
        }

        // Check if other has blocked sender
        const otherBlockList = await this._getBlockList(otherType, otherId);
        if (
            otherBlockList.some(
                (b) => b.type === senderType && b.id === senderId,
            )
        ) {
            return true;
        }

        return false;
    }

    /**
     * Add to block list
     */
    async _addToBlockList(blockerType, blockerId, targetType, targetId) {
        const table = this._getPreferencesTable(blockerType);
        const column = "blocked_chats";
        const idColumn = this._getPreferencesIdColumn(blockerType);

        await db.none(
            `UPDATE ${table} 
       SET ${column} = COALESCE(${column}, '[]')::jsonb || 
           jsonb_build_array(jsonb_build_object('type', $3, 'id', $4, 'blocked_at', NOW())),
           updated_at = NOW()
       WHERE ${idColumn} = $1`,
            [blockerId, null, targetType, targetId],
        );
    }

    /**
     * Remove from block list
     */
    async _removeFromBlockList(blockerType, blockerId, targetType, targetId) {
        const table = this._getPreferencesTable(blockerType);
        const column = "blocked_chats";
        const idColumn = this._getPreferencesIdColumn(blockerType);

        // Remove matching entries
        await db.none(
            `UPDATE ${table} 
       SET ${column} = (
         SELECT COALESCE(jsonb_agg(elem), '[]')
         FROM jsonb_array_elements(COALESCE(${column}, '[]')) elem
         WHERE NOT (elem->>'type' = $3 AND elem->>'id' = $4)
       ),
       updated_at = NOW()
       WHERE ${idColumn} = $1`,
            [blockerId, null, targetType, targetId],
        );
    }

    /**
     * Get block list
     */
    async _getBlockList(participantType, participantId) {
        try {
            const table = this._getPreferencesTable(participantType);
            const column = "blocked_chats";
            const idColumn = this._getPreferencesIdColumn(participantType);

            const result = await db.oneOrNone(
                `SELECT ${column} FROM ${table} WHERE ${idColumn} = $1`,
                [participantId],
            );

            return result?.[column] || [];
        } catch (error) {
            // Column or table may not exist yet — treat as no blocks
            logger.warn(
                `_getBlockList failed for ${participantType}: ${error.message}`,
            );
            return [];
        }
    }

    /**
     * Get preferences table for participant type
     */
    _getPreferencesTable(type) {
        switch (type) {
            case "USER":
                return "user_preferences";
            case "SHOP":
                return "shop_settings";
            case "BANK":
                return "bank_settings";
            case "ADMIN":
                return "admin_preferences";
            default:
                return "user_preferences";
        }
    }

    /**
     * Get preferences ID column for participant type
     */
    _getPreferencesIdColumn(type) {
        switch (type) {
            case "USER":
                return "user_id";
            case "SHOP":
                return "shop_id";
            case "BANK":
                return "bank_id";
            case "ADMIN":
                return "admin_id";
            default:
                return "user_id";
        }
    }

    /**
     * Check if participant is online
     */
    _isParticipantOnline(type, id) {
        switch (type) {
            case "USER":
                return socketService.isUserOnline(id);
            case "SHOP":
                return socketService.isShopOnline(id);
            case "BANK":
                return socketService.isBankOnline(id);
            case "ADMIN":
                return socketService.connectedAdmins.has(id);
            default:
                return false;
        }
    }

    /**
     * Emit event to participant via Socket.io
     */
    _emitToParticipant(type, id, event, data) {
        switch (type) {
            case "USER":
                socketService.sendToUser(id, event, data);
                break;
            case "SHOP":
                socketService.sendToShop(id, event, data);
                break;
            case "BANK":
                socketService.sendToBank(id, event, data);
                break;
            case "ADMIN":
                socketService.sendToAdmin(id, event, data);
                break;
        }
    }

    /**
     * Emit new message notification
     */
    _emitNewMessage(recipientType, recipientId, data) {
        this._emitToParticipant(
            recipientType,
            recipientId,
            "new_message",
            data,
        );
    }
}

module.exports = new ChatService();
