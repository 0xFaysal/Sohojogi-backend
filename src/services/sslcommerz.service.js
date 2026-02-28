/**
 * SSLCommerz Payment Gateway Service
 * ====================================
 * Handles SSLCommerz payment initiation, validation, and IPN verification.
 *
 * Environment Variables Required:
 *   SSLCZ_STORE_ID        - SSLCommerz Store ID
 *   SSLCZ_STORE_PASSWORD   - SSLCommerz Store Password
 *   SSLCZ_IS_LIVE          - 'true' for production, anything else for sandbox
 *   SSLCZ_SUCCESS_URL      - Callback URL on success
 *   SSLCZ_FAIL_URL         - Callback URL on failure
 *   SSLCZ_CANCEL_URL       - Callback URL on cancellation
 *   SSLCZ_IPN_URL          - IPN (Instant Payment Notification) URL
 */

const SSLCommerzPayment = require("sslcommerz-lts");
const crypto = require("crypto");
const config = require("../config");
const logger = require("../utils/logger");

class SSLCommerzService {
    constructor() {
        this.storeId = config.sslcommerz.storeId;
        this.storePassword = config.sslcommerz.storePassword;
        this.isLive = config.sslcommerz.isLive;
    }

    /**
     * Get SSLCommerz instance
     * @returns {SSLCommerzPayment}
     */
    _getSSL() {
        if (!this.storeId || !this.storePassword) {
            throw new Error(
                "SSLCommerz credentials not configured. Set SSLCZ_STORE_ID and SSLCZ_STORE_PASSWORD.",
            );
        }
        return new SSLCommerzPayment(
            this.storeId,
            this.storePassword,
            this.isLive,
        );
    }

    /**
     * Initiate an SSLCommerz payment session
     * @param {Object} params - Payment parameters
     * @param {string} params.transactionId - Unique transaction ID (e.g., TXN-xxx)
     * @param {number} params.amount - Payment amount in BDT
     * @param {string} params.customerName - Customer full name
     * @param {string} params.customerEmail - Customer email
     * @param {string} params.customerPhone - Customer phone
     * @param {string} params.shopName - Shop name (product category)
     * @param {string} params.dueCode - Due code for reference
     * @param {string} [params.productName] - Product name/description
     * @returns {Object} { sessionKey, redirectGatewayURL, ... }
     */
    async initiatePayment({
        transactionId,
        amount,
        customerName,
        customerEmail,
        customerPhone,
        shopName,
        dueCode,
        productName,
    }) {
        const sslcz = this._getSSL();

        const data = {
            total_amount: amount,
            currency: "BDT",
            tran_id: transactionId,
            success_url: config.sslcommerz.successUrl,
            fail_url: config.sslcommerz.failUrl,
            cancel_url: config.sslcommerz.cancelUrl,
            ipn_url: config.sslcommerz.ipnUrl,
            shipping_method: "NO",
            product_name: productName || `Due Payment - ${dueCode}`,
            product_category: shopName || "Due Payment",
            product_profile: "general",
            cus_name: customerName || "Customer",
            cus_email: customerEmail || "customer@sohojogi.com",
            cus_add1: "Dhaka",
            cus_city: "Dhaka",
            cus_state: "Dhaka",
            cus_postcode: "1000",
            cus_country: "Bangladesh",
            cus_phone: customerPhone || "01700000000",
            ship_name: "N/A",
            ship_add1: "N/A",
            ship_city: "N/A",
            ship_state: "N/A",
            ship_postcode: 1000,
            ship_country: "Bangladesh",
            // Value fields for reference
            value_a: dueCode,
            value_b: transactionId,
        };

        logger.info(
            `SSLCommerz: Initiating payment - TXN: ${transactionId}, Amount: ${amount} BDT`,
        );

        try {
            const apiResponse = await sslcz.init(data);

            if (apiResponse?.GatewayPageURL) {
                logger.info(
                    `SSLCommerz: Session created - TXN: ${transactionId}, SessionKey: ${apiResponse.sessionkey}`,
                );
                return {
                    success: true,
                    sessionKey: apiResponse.sessionkey,
                    redirectGatewayURL: apiResponse.GatewayPageURL,
                    directPaymentURL: apiResponse.directPaymentURLBank || null,
                    storeBanner: apiResponse.storeBanner || null,
                    status: apiResponse.status,
                };
            } else {
                logger.error(
                    "SSLCommerz: Failed to get gateway URL",
                    apiResponse,
                );
                return {
                    success: false,
                    error:
                        apiResponse?.failedreason ||
                        "Failed to initiate payment session",
                };
            }
        } catch (error) {
            logger.error("SSLCommerz: Init error", error);
            throw error;
        }
    }

    /**
     * Validate a transaction by its ID
     * Used to verify payment status from IPN or callback
     * @param {string} validationId - The val_id from SSLCommerz callback
     * @returns {Object} Validated transaction data
     */
    async validateTransaction(validationId) {
        const sslcz = this._getSSL();

        try {
            const response = await sslcz.validate({val_id: validationId});

            logger.info(
                `SSLCommerz: Validation response for val_id: ${validationId}`,
                {
                    status: response?.status,
                    tran_id: response?.tran_id,
                },
            );

            return {
                isValid:
                    response?.status === "VALID" ||
                    response?.status === "VALIDATED",
                status: response?.status,
                tranId: response?.tran_id,
                amount: parseFloat(response?.amount || 0),
                currency: response?.currency,
                bankTranId: response?.bank_tran_id,
                cardType: response?.card_type,
                cardNo: response?.card_no,
                cardIssuer: response?.card_issuer,
                cardBrand: response?.card_brand,
                cardIssuerCountry: response?.card_issuer_country,
                storeAmount: parseFloat(response?.store_amount || 0),
                validationDate: response?.tran_date,
                valId: response?.val_id,
                raw: response,
            };
        } catch (error) {
            logger.error("SSLCommerz: Validation error", error);
            throw error;
        }
    }

    /**
     * Initiate a refund through SSLCommerz
     * @param {string} bankTranId - The bank_tran_id from the original transaction
     * @param {number} refundAmount - Amount to refund
     * @param {string} reason - Refund reason
     * @returns {Object} Refund response
     */
    async initiateRefund(bankTranId, refundAmount, reason) {
        const sslcz = this._getSSL();

        try {
            const response = await sslcz.initiateRefund({
                bank_tran_id: bankTranId,
                refund_amount: refundAmount,
                refund_remarks: reason,
            });

            logger.info(
                `SSLCommerz: Refund initiated - bank_tran_id: ${bankTranId}, amount: ${refundAmount}`,
            );

            return {
                success: response?.status === "success",
                refundRefId: response?.refund_ref_id,
                status: response?.status,
                errorReason: response?.errorReason,
                raw: response,
            };
        } catch (error) {
            logger.error("SSLCommerz: Refund error", error);
            throw error;
        }
    }

    /**
     * Verify IPN hash signature from SSLCommerz callback
     * Prevents forged IPN callbacks from marking payments as paid
     * @param {Object} data - The IPN POST body
     * @returns {boolean} Whether the signature is valid
     */
    verifyIPNHash(data) {
        if (!this.storePassword) return false;

        const verifySign = data.verify_sign;
        const verifyKey = data.verify_key;

        if (!verifySign || !verifyKey) {
            logger.warn("SSLCommerz IPN: Missing verify_sign or verify_key");
            return false;
        }

        // Build the string from the keys specified by SSLCommerz
        const keyFields = verifyKey.split(",");
        const dataToSign = {};
        for (const key of keyFields) {
            dataToSign[key] = data[key] || "";
        }
        // Append store_passwd md5
        dataToSign["store_passwd"] = crypto
            .createHash("md5")
            .update(this.storePassword)
            .digest("hex");

        // Sort keys and build verification string
        const sortedKeys = Object.keys(dataToSign).sort();
        const signString = sortedKeys
            .map((key) => `${key}=${dataToSign[key]}`)
            .join("&");

        const generatedSign = crypto
            .createHash("md5")
            .update(signString)
            .digest("hex");

        const isValid = generatedSign === verifySign;
        if (!isValid) {
            logger.warn(
                `SSLCommerz IPN: Hash mismatch. Expected: ${verifySign}, Got: ${generatedSign}`,
            );
        }
        return isValid;
    }

    /**
     * Check if SSLCommerz is properly configured
     * @returns {boolean}
     */
    isConfigured() {
        return !!(this.storeId && this.storePassword);
    }
}

module.exports = new SSLCommerzService();
