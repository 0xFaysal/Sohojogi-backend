/**
 * Bank Loan Products Service
 * ==========================
 * Business logic for managing loan products/schemes.
 * Banks can create, update, and manage loan products that users can apply for.
 */

const {db} = require("../../../config/database");
const logger = require("../../../utils/logger");
const ApiError = require("../../../utils/ApiError");

class BankLoanProductsService {
    /**
     * Get all loan products for a bank
     */
    async getLoanProducts(bankId, filters = {}) {
        const { is_active, page = 1, limit = 20 } = filters;
        const offset = (page - 1) * limit;

        let activeCondition = "";
        const params = [bankId, limit, offset];

        if (is_active !== undefined) {
            activeCondition = " AND lp.is_active = $4";
            params.push(is_active);
        }

        const [products, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    lp.*,
                    (SELECT COUNT(*) FROM loan_applications la WHERE la.product_id = lp.id) as applications_count,
                    (SELECT COUNT(*) FROM loans l WHERE l.application_id IN 
                        (SELECT id FROM loan_applications WHERE product_id = lp.id)) as active_loans_count
                FROM loan_products lp
                WHERE lp.bank_id = $1 ${activeCondition}
                ORDER BY lp.created_at DESC
                LIMIT $2 OFFSET $3`,
                params
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM loan_products lp
                WHERE lp.bank_id = $1 ${activeCondition}`,
                is_active !== undefined ? [bankId, is_active] : [bankId]
            ),
        ]);

        return {
            products: products || [],
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }

    /**
     * Get single loan product by ID
     */
    async getLoanProductById(productId, bankId) {
        const product = await db.oneOrNone(
            `SELECT 
                lp.*,
                (SELECT COUNT(*) FROM loan_applications la WHERE la.product_id = lp.id) as applications_count,
                (SELECT COUNT(*) FROM loan_applications la WHERE la.product_id = lp.id AND la.status = 'APPROVED') as approved_count
            FROM loan_products lp
            WHERE lp.id = $1 AND lp.bank_id = $2`,
            [productId, bankId]
        );

        if (!product) {
            throw ApiError.notFound("Loan product not found");
        }

        return product;
    }

    /**
     * Create a new loan product
     */
    async createLoanProduct(bankId, productData) {
        const {
            product_name,
            product_code,
            description,
            min_amount,
            max_amount,
            interest_rate,
            interest_type = "FLAT",
            min_tenure_months,
            max_tenure_months,
            processing_fee_percent = 0,
            processing_fee_fixed = 0,
            min_credit_score,
            min_age = 18,
            max_age = 60,
            required_documents = [],
            is_active = true,
        } = productData;

        // Check for duplicate product code
        const existing = await db.oneOrNone(
            `SELECT id FROM loan_products WHERE product_code = $1`,
            [product_code]
        );

        if (existing) {
            throw ApiError.conflict("Product code already exists");
        }

        const product = await db.one(
            `INSERT INTO loan_products (
                bank_id, product_name, product_code, description,
                min_amount, max_amount, interest_rate, interest_type,
                min_tenure_months, max_tenure_months,
                processing_fee_percent, processing_fee_fixed,
                min_credit_score, min_age, max_age,
                required_documents, is_active
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
            RETURNING *`,
            [
                bankId,
                product_name,
                product_code,
                description,
                min_amount,
                max_amount,
                interest_rate,
                interest_type,
                min_tenure_months,
                max_tenure_months,
                processing_fee_percent,
                processing_fee_fixed,
                min_credit_score,
                min_age,
                max_age,
                JSON.stringify(required_documents),
                is_active,
            ]
        );

        return product;
    }

    /**
     * Update a loan product
     */
    async updateLoanProduct(productId, bankId, updateData) {
        const product = await this.getLoanProductById(productId, bankId);

        const {
            product_name,
            description,
            min_amount,
            max_amount,
            interest_rate,
            interest_type,
            min_tenure_months,
            max_tenure_months,
            processing_fee_percent,
            processing_fee_fixed,
            min_credit_score,
            min_age,
            max_age,
            required_documents,
            is_active,
        } = updateData;

        const updated = await db.one(
            `UPDATE loan_products SET
                product_name = COALESCE($3, product_name),
                description = COALESCE($4, description),
                min_amount = COALESCE($5, min_amount),
                max_amount = COALESCE($6, max_amount),
                interest_rate = COALESCE($7, interest_rate),
                interest_type = COALESCE($8, interest_type),
                min_tenure_months = COALESCE($9, min_tenure_months),
                max_tenure_months = COALESCE($10, max_tenure_months),
                processing_fee_percent = COALESCE($11, processing_fee_percent),
                processing_fee_fixed = COALESCE($12, processing_fee_fixed),
                min_credit_score = COALESCE($13, min_credit_score),
                min_age = COALESCE($14, min_age),
                max_age = COALESCE($15, max_age),
                required_documents = COALESCE($16, required_documents),
                is_active = COALESCE($17, is_active),
                updated_at = NOW()
            WHERE id = $1 AND bank_id = $2
            RETURNING *`,
            [
                productId,
                bankId,
                product_name,
                description,
                min_amount,
                max_amount,
                interest_rate,
                interest_type,
                min_tenure_months,
                max_tenure_months,
                processing_fee_percent,
                processing_fee_fixed,
                min_credit_score,
                min_age,
                max_age,
                required_documents ? JSON.stringify(required_documents) : null,
                is_active,
            ]
        );

        return updated;
    }

    /**
     * Toggle loan product active status
     */
    async toggleProductStatus(productId, bankId) {
        const product = await this.getLoanProductById(productId, bankId);

        const updated = await db.one(
            `UPDATE loan_products SET
                is_active = NOT is_active,
                updated_at = NOW()
            WHERE id = $1 AND bank_id = $2
            RETURNING *`,
            [productId, bankId]
        );

        return updated;
    }

    /**
     * Delete a loan product (soft delete by deactivating)
     */
    async deleteLoanProduct(productId, bankId) {
        const product = await this.getLoanProductById(productId, bankId);

        // Check if there are active loans for this product
        const activeLoans = await db.oneOrNone(
            `SELECT COUNT(*) as count
            FROM loans l
            JOIN loan_applications la ON la.id = l.application_id
            WHERE la.product_id = $1 AND l.status = 'ACTIVE'`,
            [productId]
        );

        if (parseInt(activeLoans?.count) > 0) {
            throw ApiError.badRequest(
                "Cannot delete product with active loans. Deactivate it instead."
            );
        }

        await db.none(
            `DELETE FROM loan_products WHERE id = $1 AND bank_id = $2`,
            [productId, bankId]
        );

        return { deleted: true };
    }

    /**
     * Get public loan products for users to view
     * This can be called without bank authentication
     */
    async getPublicLoanProducts(filters = {}) {
        const { bank_id, min_amount, max_amount, credit_score, page = 1, limit = 20 } = filters;
        const offset = (page - 1) * limit;

        let conditions = ["lp.is_active = true"];
        const params = [];
        let paramIndex = 1;

        if (bank_id) {
            conditions.push(`lp.bank_id = $${paramIndex++}`);
            params.push(bank_id);
        }

        if (min_amount) {
            conditions.push(`lp.max_amount >= $${paramIndex++}`);
            params.push(min_amount);
        }

        if (max_amount) {
            conditions.push(`lp.min_amount <= $${paramIndex++}`);
            params.push(max_amount);
        }

        if (credit_score) {
            conditions.push(`lp.min_credit_score <= $${paramIndex++}`);
            params.push(credit_score);
        }

        params.push(limit, offset);

        const whereClause = conditions.join(" AND ");

        const [products, countResult] = await Promise.all([
            db.manyOrNone(
                `SELECT 
                    lp.id, lp.product_name, lp.product_code, lp.description,
                    lp.min_amount, lp.max_amount, lp.interest_rate, lp.interest_type,
                    lp.min_tenure_months, lp.max_tenure_months,
                    lp.processing_fee_percent, lp.processing_fee_fixed,
                    lp.min_credit_score, lp.min_age, lp.max_age,
                    lp.required_documents,
                    b.id as bank_id, b.bank_name, b.bank_logo
                FROM loan_products lp
                JOIN banks b ON b.id = lp.bank_id AND b.status = 'ACTIVE'
                WHERE ${whereClause}
                ORDER BY lp.interest_rate ASC, lp.max_amount DESC
                LIMIT $${paramIndex++} OFFSET $${paramIndex}`,
                params
            ),
            db.one(
                `SELECT COUNT(*) as total
                FROM loan_products lp
                JOIN banks b ON b.id = lp.bank_id AND b.status = 'ACTIVE'
                WHERE ${whereClause}`,
                params.slice(0, -2)
            ),
        ]);

        return {
            products: products || [],
            pagination: {
                total: parseInt(countResult.total),
                page,
                limit,
                total_pages: Math.ceil(parseInt(countResult.total) / limit),
            },
        };
    }
}

module.exports = new BankLoanProductsService();
