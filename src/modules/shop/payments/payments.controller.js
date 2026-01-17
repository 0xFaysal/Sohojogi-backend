/**
 * Shop Payments Controller
 * ========================
 * HTTP request handlers for shop payment management
 * 
 * Features:
 * - S-PAY-001: Receive SSL Pay [H]
 * - S-PAY-002: Payment History [H]
 * - S-PAY-003: Bank Settlement [H]
 * - S-PAY-004: Settle History [M]
 * - S-PAY-005: Pay Alerts [H]
 * - S-PAY-006: Refund Request [M]
 * - S-PAY-007: Loan Disbursement [H]
 * - S-PAY-008: Cash Receipt [M]
 */

const paymentsService = require('./payments.service');
const { asyncHandler } = require('../../../utils/asyncHandler');
const { successResponse } = require('../../../utils/response');

// S-PAY-001: Initiate SSL Payment
const initiateSSLPayment = asyncHandler(async (req, res) => {
  const result = await paymentsService.initiateSSLPayment(req.shop.id, req.body);
  successResponse(res, 201, 'SSL payment initiated successfully', result);
});

// S-PAY-001: Handle SSL Callback
const handleSSLCallback = asyncHandler(async (req, res) => {
  const result = await paymentsService.handleSSLCallback(req.shop.id, req.body);
  successResponse(res, 200, 'Payment callback processed', result);
});

// S-PAY-002: Get Payment History
const getPaymentHistory = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentHistory(req.shop.id, req.query);
  successResponse(res, 200, 'Payment history retrieved successfully', result);
});

// S-PAY-002: Get Payment Details
const getPaymentDetails = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentDetails(req.shop.id, req.params.paymentId);
  successResponse(res, 200, 'Payment details retrieved successfully', result);
});

// S-PAY-003: Get Pending Settlement
const getPendingSettlement = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPendingSettlement(req.shop.id);
  successResponse(res, 200, 'Pending settlement info retrieved successfully', result);
});

// S-PAY-003: Request Settlement
const requestSettlement = asyncHandler(async (req, res) => {
  const result = await paymentsService.requestSettlement(req.shop.id, req.body);
  successResponse(res, 201, 'Settlement requested successfully', result);
});

// S-PAY-004: Get Settlement History
const getSettlementHistory = asyncHandler(async (req, res) => {
  const result = await paymentsService.getSettlementHistory(req.shop.id, req.query);
  successResponse(res, 200, 'Settlement history retrieved successfully', result);
});

// S-PAY-004: Get Settlement Details
const getSettlementDetails = asyncHandler(async (req, res) => {
  const result = await paymentsService.getSettlementDetails(req.shop.id, req.params.settlementId);
  successResponse(res, 200, 'Settlement details retrieved successfully', result);
});

// S-PAY-005: Get Payment Alerts
const getPaymentAlerts = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentAlerts(req.shop.id, req.query);
  successResponse(res, 200, 'Payment alerts retrieved successfully', result);
});

// S-PAY-005: Mark Alert Read
const markAlertRead = asyncHandler(async (req, res) => {
  const result = await paymentsService.markAlertRead(req.shop.id, req.params.alertId);
  successResponse(res, 200, 'Alert marked as read', result);
});

// S-PAY-005: Mark All Alerts Read
const markAllAlertsRead = asyncHandler(async (req, res) => {
  const result = await paymentsService.markAllAlertsRead(req.shop.id);
  successResponse(res, 200, 'All alerts marked as read', result);
});

// S-PAY-006: Request Refund
const requestRefund = asyncHandler(async (req, res) => {
  const result = await paymentsService.requestRefund(req.shop.id, req.params.paymentId, req.body);
  successResponse(res, 201, 'Refund request submitted successfully', result);
});

// S-PAY-007: Get Loan Disbursements
const getLoanDisbursements = asyncHandler(async (req, res) => {
  const result = await paymentsService.getLoanDisbursements(req.shop.id, req.query);
  successResponse(res, 200, 'Loan disbursements retrieved successfully', result);
});

// S-PAY-007: Get Disbursement Details
const getDisbursementDetails = asyncHandler(async (req, res) => {
  const result = await paymentsService.getDisbursementDetails(req.shop.id, req.params.disbursementId);
  successResponse(res, 200, 'Disbursement details retrieved successfully', result);
});

// S-PAY-008: Generate Cash Receipt
const generateCashReceipt = asyncHandler(async (req, res) => {
  const result = await paymentsService.generateCashReceipt(req.shop.id, req.params.paymentId);
  successResponse(res, 201, 'Receipt generated successfully', result);
});

// S-PAY-008: Send Receipt
const sendReceipt = asyncHandler(async (req, res) => {
  const result = await paymentsService.sendReceipt(req.shop.id, req.params.paymentId, req.body);
  successResponse(res, 200, 'Receipt sent successfully', result);
});

// Utility: Get Payment Stats
const getPaymentStats = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentStats(req.shop.id, req.query);
  successResponse(res, 200, 'Payment statistics retrieved successfully', result);
});

module.exports = {
  initiateSSLPayment,
  handleSSLCallback,
  getPaymentHistory,
  getPaymentDetails,
  getPendingSettlement,
  requestSettlement,
  getSettlementHistory,
  getSettlementDetails,
  getPaymentAlerts,
  markAlertRead,
  markAllAlertsRead,
  requestRefund,
  getLoanDisbursements,
  getDisbursementDetails,
  generateCashReceipt,
  sendReceipt,
  getPaymentStats
};
