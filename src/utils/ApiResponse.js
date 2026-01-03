// 1. Create ApiResponse class

class ApiResponse {
  // 2. Constructor takes: statusCode, message, data, meta
  constructor(statusCode, message, data = null, meta = null) {
    // Set this.success = statusCode < 400
    this.success = statusCode < 400;
    // Set this.statusCode
    this.statusCode = statusCode;
    // Set this.message
    this.message = message;
    // Set this.data (only if not null)
    if (data !== null) {
      this.data = data;
    }
    // Set this.meta (only if not null) - for pagination info
    if (meta !== null) {
      this.meta = meta;
    }
  }

  // 3. Add a send method to actually send the response
  send(res) {

    return res.status(this.statusCode).json(this);
  }

  // 4. Add static factory methods:



  static success(data, message = 'Success', meta = null) {
    return new ApiResponse(200, message, data, meta)
  }

  static created(data, message = 'Created Successfully') {
    return new ApiResponse(201, message, data)
  }

  static noContent(message = 'No Content') {
    return new ApiResponse(204, message)
  }
}

// 5. Export the class
module.exports = ApiResponse;