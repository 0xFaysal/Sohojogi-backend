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
  successResponse(res, result, 'SSL payment initiated successfully', 201);
});

// S-PAY-001: Handle SSL Callback
const handleSSLCallback = asyncHandler(async (req, res) => {
  const result = await paymentsService.handleSSLCallback(req.shop.id, req.body);
  successResponse(res, result, 'Payment callback processed');
});

// S-PAY-002: Get Payment History
const getPaymentHistory = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentHistory(req.shop.id, req.query);
  successResponse(res, result, 'Payment history retrieved successfully');
});

// S-PAY-002: Get Payment Details
const getPaymentDetails = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentDetails(req.shop.id, req.params.paymentId);
  successResponse(res, result, 'Payment details retrieved successfully');
});

// S-PAY-003: Get Pending Settlement
const getPendingSettlement = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPendingSettlement(req.shop.id);
  successResponse(res, result, 'Pending settlement info retrieved successfully');
});

// S-PAY-003: Request Settlement
const requestSettlement = asyncHandler(async (req, res) => {
  const result = await paymentsService.requestSettlement(req.shop.id, req.body);
  successResponse(res, result, 'Settlement requested successfully', 201);
});

// S-PAY-004: Get Settlement History
const getSettlementHistory = asyncHandler(async (req, res) => {
  const result = await paymentsService.getSettlementHistory(req.shop.id, req.query);
  successResponse(res, result, 'Settlement history retrieved successfully');
});

// S-PAY-004: Get Settlement Details
const getSettlementDetails = asyncHandler(async (req, res) => {
  const result = await paymentsService.getSettlementDetails(req.shop.id, req.params.settlementId);
  successResponse(res, result, 'Settlement details retrieved successfully');
});

// S-PAY-005: Get Payment Alerts
const getPaymentAlerts = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentAlerts(req.shop.id, req.query);
  successResponse(res, result, 'Payment alerts retrieved successfully');
});

// S-PAY-005: Mark Alert Read
const markAlertRead = asyncHandler(async (req, res) => {
  const result = await paymentsService.markAlertRead(req.shop.id, req.params.alertId);
  successResponse(res, result, 'Alert marked as read');
});

// S-PAY-005: Mark All Alerts Read
const markAllAlertsRead = asyncHandler(async (req, res) => {
  const result = await paymentsService.markAllAlertsRead(req.shop.id);
  successResponse(res, result, 'All alerts marked as read');
});

// S-PAY-006: Request Refund
const requestRefund = asyncHandler(async (req, res) => {
  const result = await paymentsService.requestRefund(req.shop.id, req.params.paymentId, req.body);
  successResponse(res, result, 'Refund request submitted successfully', 201);
});

// S-PAY-007: Get Loan Disbursements
const getLoanDisbursements = asyncHandler(async (req, res) => {
  const result = await paymentsService.getLoanDisbursements(req.shop.id, req.query);
  successResponse(res, result, 'Loan disbursements retrieved successfully');
});

// S-PAY-007: Get Disbursement Details
const getDisbursementDetails = asyncHandler(async (req, res) => {
  const result = await paymentsService.getDisbursementDetails(req.shop.id, req.params.disbursementId);
  successResponse(res, result, 'Disbursement details retrieved successfully');
});

// S-PAY-008: Generate Cash Receipt
const generateCashReceipt = asyncHandler(async (req, res) => {
  const result = await paymentsService.generateCashReceipt(req.shop.id, req.params.paymentId);
  successResponse(res, result, 'Receipt generated successfully', 201);
});

// S-PAY-008: Send Receipt
const sendReceipt = asyncHandler(async (req, res) => {
  const result = await paymentsService.sendReceipt(req.shop.id, req.params.paymentId, req.body);
  successResponse(res, result, 'Receipt sent successfully');
});

// Utility: Get Payment Stats
const getPaymentStats = asyncHandler(async (req, res) => {
  const result = await paymentsService.getPaymentStats(req.shop.id, req.query);
  successResponse(res, result, 'Payment statistics retrieved successfully');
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
