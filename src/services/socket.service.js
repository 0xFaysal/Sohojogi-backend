/**
 * Socket.io Service
 * =================
 * Real-time communication service for notifications, chat, and live updates
 *
 * Features:
 * - Real-time notifications push
 * - User/Shop/Admin rooms
 * - JWT authentication for socket connections
 * - Event broadcasting
 */

const {Server} = require("socket.io");
const jwt = require("jsonwebtoken");
const config = require("../config");
const logger = require("../utils/logger");

class SocketService {
    constructor() {
        this.io = null;
        this.connectedUsers = new Map(); // userId -> socketId mapping
        this.connectedShops = new Map(); // shopId -> socketId mapping
        this.connectedBanks = new Map(); // bankId -> socketId mapping
        this.connectedAdmins = new Map(); // adminId -> socketId mapping
    }

    /**
     * Initialize Socket.io with HTTP server
     */
    initialize(httpServer) {
        this.io = new Server(httpServer, {
            cors: {
                origin: config.app.corsOrigin,
                methods: ["GET", "POST"],
                credentials: true,
            },
            pingTimeout: 60000,
            pingInterval: 25000,
        });

        // Authentication middleware
        this.io.use(async (socket, next) => {
            try {
                const token =
                    socket.handshake.auth.token || socket.handshake.query.token;

                if (!token) {
                    return next(new Error("Authentication required"));
                }

                const decoded = jwt.verify(token, config.jwt.accessSecret);
                socket.user = decoded;
                next();
            } catch (error) {
                logger.error("Socket authentication failed:", error.message);
                next(new Error("Invalid token"));
            }
        });

        // Connection handler
        this.io.on("connection", (socket) => {
            this._handleConnection(socket);
        });

        logger.info("🔌 Socket.io initialized");
        return this.io;
    }

    /**
     * Handle new socket connection
     */
    _handleConnection(socket) {
        const {user} = socket;
        const entityType = user.type || user.entity_type || "USER"; // USER, SHOP, BANK, ADMIN
        const entityId = user.id;

        // Join appropriate room based on entity type
        const roomName = `${entityType.toLowerCase()}_${entityId}`;
        socket.join(roomName);

        // Track connection
        this._trackConnection(entityType, entityId, socket.id);

        logger.info(`🔌 Socket connected: ${roomName} (${socket.id})`);

        // Handle joining specific rooms (for conversations, etc.)
        socket.on("join_room", (room) => {
            socket.join(room);
            logger.debug(`Socket ${socket.id} joined room: ${room}`);
        });

        // Handle leaving rooms
        socket.on("leave_room", (room) => {
            socket.leave(room);
            logger.debug(`Socket ${socket.id} left room: ${room}`);
        });

        // Handle disconnection
        socket.on("disconnect", (reason) => {
            this._handleDisconnect(entityType, entityId, socket.id, reason);
        });

        // Send connection confirmation
        socket.emit("connected", {
            message: "Connected to Sohojogi real-time service",
            room: roomName,
            timestamp: new Date().toISOString(),
        });
    }

    /**
     * Track socket connection
     */
    _trackConnection(entityType, entityId, socketId) {
        const map = this._getConnectionMap(entityType);
        if (map) {
            map.set(entityId, socketId);
        }
    }

    /**
     * Handle socket disconnection
     */
    _handleDisconnect(entityType, entityId, socketId, reason) {
        const map = this._getConnectionMap(entityType);
        if (map) {
            map.delete(entityId);
        }
        logger.info(
            `🔌 Socket disconnected: ${entityType.toLowerCase()}_${entityId} (${reason})`,
        );
    }

    /**
     * Get connection map based on entity type
     */
    _getConnectionMap(entityType) {
        switch (entityType) {
            case "USER":
                return this.connectedUsers;
            case "SHOP":
                return this.connectedShops;
            case "BANK":
                return this.connectedBanks;
            case "ADMIN":
                return this.connectedAdmins;
            default:
                return null;
        }
    }

    /**
     * ==========================================
     * NOTIFICATION METHODS
     * ==========================================
     */

    /**
     * Send notification to a specific user
     */
    sendToUser(userId, event, data) {
        const room = `user_${userId}`;
        this.io?.to(room).emit(event, {
            ...data,
            timestamp: new Date().toISOString(),
        });
        logger.debug(`📤 Sent ${event} to user_${userId}`);
    }

    /**
     * Send notification to a specific shop
     */
    sendToShop(shopId, event, data) {
        const room = `shop_${shopId}`;
        this.io?.to(room).emit(event, {
            ...data,
            timestamp: new Date().toISOString(),
        });
        logger.debug(`📤 Sent ${event} to shop_${shopId}`);
    }

    /**
     * Send notification to a specific bank
     */
    sendToBank(bankId, event, data) {
        const room = `bank_${bankId}`;
        this.io?.to(room).emit(event, {
            ...data,
            timestamp: new Date().toISOString(),
        });
        logger.debug(`📤 Sent ${event} to bank_${bankId}`);
    }

    /**
     * Send notification to a specific admin
     */
    sendToAdmin(adminId, event, data) {
        const room = `admin_${adminId}`;
        this.io?.to(room).emit(event, {
            ...data,
            timestamp: new Date().toISOString(),
        });
        logger.debug(`📤 Sent ${event} to admin_${adminId}`);
    }

    /**
     * Send to any entity by type (USER, SHOP, BANK, ADMIN)
     * Generic dispatcher used by notifications service
     */
    sendToEntity(entityType, entityId, event, data) {
        switch (entityType) {
            case "USER":
                this.sendToUser(entityId, event, data);
                break;
            case "SHOP":
                this.sendToShop(entityId, event, data);
                break;
            case "BANK":
                this.sendToBank(entityId, event, data);
                break;
            case "ADMIN":
                this.sendToAdmin(entityId, event, data);
                break;
            default:
                logger.warn(`Unknown entity type for socket: ${entityType}`);
        }
    }

    /**
     * Send notification to all admins
     */
    broadcastToAdmins(event, data) {
        this.connectedAdmins.forEach((socketId, adminId) => {
            this.sendToAdmin(adminId, event, data);
        });
    }

    /**
     * Send to a specific room
     */
    sendToRoom(room, event, data) {
        this.io?.to(room).emit(event, {
            ...data,
            timestamp: new Date().toISOString(),
        });
    }

    /**
     * Broadcast to all connected clients
     */
    broadcast(event, data) {
        this.io?.emit(event, {
            ...data,
            timestamp: new Date().toISOString(),
        });
    }

    /**
     * ==========================================
     * NOTIFICATION EVENTS
     * ==========================================
     */

    /**
     * Send real-time notification
     */
    emitNotification(recipientType, recipientId, notification) {
        const eventName = "notification";
        const data = {
            notification_id: notification.notification_id,
            notification_type: notification.notification_type,
            title: notification.title,
            message: notification.message,
            data: notification.data,
            created_at: notification.created_at,
        };

        switch (recipientType) {
            case "USER":
                this.sendToUser(recipientId, eventName, data);
                break;
            case "SHOP":
                this.sendToShop(recipientId, eventName, data);
                break;
            case "BANK":
                this.sendToBank(recipientId, eventName, data);
                break;
            case "ADMIN":
                this.sendToAdmin(recipientId, eventName, data);
                break;
        }
    }

    /**
     * Emit transaction pending approval
     */
    emitTransactionPending(userId, transaction) {
        this.sendToUser(userId, "transaction_pending", {
            type: "TRANSACTION_PENDING",
            due_id: transaction.due_id,
            due_code: transaction.due_code,
            shop_name: transaction.shop_name,
            amount: transaction.amount,
            message: `${transaction.shop_name} wants to record ৳${transaction.amount}`,
        });
    }

    /**
     * Emit payment reminder
     */
    emitPaymentReminder(userId, reminder) {
        this.sendToUser(userId, "payment_reminder", {
            type: "PAYMENT_REMINDER",
            due_id: reminder.due_id,
            due_code: reminder.due_code,
            shop_name: reminder.shop_name,
            amount: reminder.amount,
            due_date: reminder.due_date,
            days_until_due: reminder.days_until_due,
            message: `Payment of ৳${reminder.amount} to ${reminder.shop_name} is due in ${reminder.days_until_due} days`,
        });
    }

    /**
     * Emit credit score update
     */
    emitScoreUpdate(userId, scoreData) {
        this.sendToUser(userId, "score_update", {
            type: scoreData.increased ? "SCORE_INCREASED" : "SCORE_DECREASED",
            old_score: scoreData.old_score,
            new_score: scoreData.new_score,
            change: scoreData.new_score - scoreData.old_score,
            message: `Your credit score ${scoreData.increased ? "increased" : "decreased"} from ${scoreData.old_score} to ${scoreData.new_score}`,
        });
    }

    /**
     * Emit security alert
     */
    emitSecurityAlert(userId, alert) {
        this.sendToUser(userId, "security_alert", {
            type: "SECURITY_ALERT",
            alert_type: alert.alert_type,
            severity: alert.severity,
            description: alert.description,
            ip_address: alert.ip_address,
        });
    }

    /**
     * ==========================================
     * UTILITY METHODS
     * ==========================================
     */

    /**
     * Check if user is online
     */
    isUserOnline(userId) {
        return this.connectedUsers.has(userId);
    }

    /**
     * Check if shop is online
     */
    isShopOnline(shopId) {
        return this.connectedShops.has(shopId);
    }

    /**
     * Check if bank is online
     */
    isBankOnline(bankId) {
        return this.connectedBanks.has(bankId);
    }

    /**
     * Get online users count
     */
    getOnlineUsersCount() {
        return this.connectedUsers.size;
    }

    /**
     * Get online shops count
     */
    getOnlineShopsCount() {
        return this.connectedShops.size;
    }

    /**
     * Get all connection stats
     */
    getStats() {
        return {
            users: this.connectedUsers.size,
            shops: this.connectedShops.size,
            banks: this.connectedBanks.size,
            admins: this.connectedAdmins.size,
            total:
                this.connectedUsers.size +
                this.connectedShops.size +
                this.connectedBanks.size +
                this.connectedAdmins.size,
        };
    }
}

// Singleton instance
const socketService = new SocketService();

module.exports = socketService;
