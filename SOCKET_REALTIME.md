# Real-time Notifications with Socket.io

## Overview

SOHOJOGI uses Socket.io for real-time bidirectional communication. This enables instant notification delivery to connected users, shops, and admins.

## Client Connection

### JavaScript/React Client

```javascript
import { io } from 'socket.io-client';

// Connect with authentication
const socket = io('http://localhost:5000', {
  auth: {
    token: 'your_jwt_token_here'
  }
});

// Connection events
socket.on('connect', () => {
  console.log('Connected to SOHOJOGI real-time service');
});

socket.on('connected', (data) => {
  console.log('Welcome message:', data);
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});

socket.on('connect_error', (error) => {
  console.error('Connection failed:', error.message);
});
```

### Authentication

The socket connection requires a valid JWT token. The token can be provided in two ways:

1. **Auth object (recommended)**:

```javascript
const socket = io(url, {
  auth: { token: 'jwt_token' }
});
```

1. **Query parameter**:

```javascript
const socket = io(url + '?token=jwt_token');
```

## Event Types

### Notification Events

#### `notification`

Generic notification event for all notification types.

```javascript
socket.on('notification', (data) => {
  console.log('New notification:', data);
  // data: {
  //   notification_id: number,
  //   notification_type: string,
  //   title: string,
  //   message: string,
  //   data: object,
  //   created_at: string,
  //   timestamp: string
  // }
});
```

#### `transaction_pending`

When a shop records a transaction that needs user approval.

```javascript
socket.on('transaction_pending', (data) => {
  console.log('Transaction pending approval:', data);
  // data: {
  //   type: 'TRANSACTION_PENDING',
  //   due_id: number,
  //   due_code: string,
  //   shop_name: string,
  //   amount: number,
  //   message: string,
  //   timestamp: string
  // }
});
```

#### `payment_reminder`

Payment reminder notification.

```javascript
socket.on('payment_reminder', (data) => {
  console.log('Payment reminder:', data);
  // data: {
  //   type: 'PAYMENT_REMINDER',
  //   due_id: number,
  //   due_code: string,
  //   shop_name: string,
  //   amount: number,
  //   due_date: string,
  //   days_until_due: number,
  //   message: string,
  //   timestamp: string
  // }
});
```

#### `score_update`

Credit score change notification.

```javascript
socket.on('score_update', (data) => {
  console.log('Score updated:', data);
  // data: {
  //   type: 'SCORE_INCREASED' | 'SCORE_DECREASED',
  //   old_score: number,
  //   new_score: number,
  //   change: number,
  //   message: string,
  //   timestamp: string
  // }
});
```

#### `security_alert`

Security alert notification.

```javascript
socket.on('security_alert', (data) => {
  console.log('Security alert:', data);
  // data: {
  //   type: 'SECURITY_ALERT',
  //   alert_type: string,
  //   severity: 'HIGH' | 'MEDIUM' | 'LOW',
  //   description: string,
  //   ip_address: string,
  //   timestamp: string
  // }
});
```

## Room Management

### Automatic Room Assignment

Upon connection, users are automatically joined to their personal room based on entity type:

- **Users**: `user_{userId}`
- **Shops**: `shop_{shopId}`
- **Admins**: `admin_{adminId}`

### Joining Custom Rooms

```javascript
// Join a room (e.g., conversation room)
socket.emit('join_room', 'conversation_123');

// Leave a room
socket.emit('leave_room', 'conversation_123');
```

## React Integration Example

### NotificationProvider.jsx

```jsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const socketInstance = io(process.env.REACT_APP_API_URL, {
      auth: { token }
    });

    socketInstance.on('connect', () => {
      console.log('Socket connected');
    });

    socketInstance.on('notification', (data) => {
      setNotifications(prev => [data, ...prev]);
      setUnreadCount(prev => prev + 1);
      
      // Show browser notification
      if (Notification.permission === 'granted') {
        new Notification(data.title, {
          body: data.message,
          icon: '/logo.png'
        });
      }
    });

    socketInstance.on('transaction_pending', (data) => {
      // Show toast notification
      toast.warning(data.message);
    });

    socketInstance.on('payment_reminder', (data) => {
      toast.info(data.message);
    });

    socketInstance.on('score_update', (data) => {
      if (data.type === 'SCORE_INCREASED') {
        toast.success(data.message);
      } else {
        toast.warning(data.message);
      }
    });

    socketInstance.on('security_alert', (data) => {
      toast.error(data.description);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [isAuthenticated, token]);

  const markAsRead = (notificationId) => {
    setNotifications(prev =>
      prev.map(n =>
        n.notification_id === notificationId ? { ...n, is_read: true } : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return (
    <NotificationContext.Provider value={{
      socket,
      notifications,
      unreadCount,
      markAsRead
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
```

### NotificationBell.jsx

```jsx
import React, { useState } from 'react';
import { useNotifications } from './NotificationProvider';
import { Bell } from 'lucide-react';

const NotificationBell = () => {
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full hover:bg-gray-100"
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border max-h-96 overflow-y-auto">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Notifications</h3>
          </div>
          
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No notifications yet
            </div>
          ) : (
            notifications.map(notification => (
              <div
                key={notification.notification_id}
                className={`p-4 border-b hover:bg-gray-50 cursor-pointer ${
                  !notification.is_read ? 'bg-blue-50' : ''
                }`}
                onClick={() => markAsRead(notification.notification_id)}
              >
                <p className="font-medium">{notification.title}</p>
                <p className="text-sm text-gray-600">{notification.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(notification.created_at).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
```

## Server-Side Usage

### Sending Notifications from Services

```javascript
const notificationsService = require('./modules/user/notifications/notifications.service');

// Send payment reminder
await notificationsService.sendPaymentReminderNotification(userId, {
  due_id: 123,
  due_code: 'DUE-ABC123',
  shop_name: 'ABC Store',
  amount: 1500,
  due_date: '2024-02-15',
  days_until_due: 3
});

// Send score change notification
await notificationsService.sendScoreChangeNotification(userId, {
  old_score: 650,
  new_score: 680,
  change_reason: 'On-time payment recorded'
});

// Send security alert
await notificationsService.createSecurityAlert(
  userId,
  'NEW_DEVICE_LOGIN',
  'MEDIUM',
  'New login from unrecognized device',
  { ip_address: '192.168.1.1', device_info: 'Chrome on Windows' }
);

// Send transaction notification
await notificationsService.sendTransactionNotification(userId, {
  transaction_type: 'DUE_CREATED',
  amount: 500,
  shop_name: 'XYZ Shop',
  due_code: 'DUE-XYZ789',
  due_id: 456
});
```

## Environment Variables

```env
# Socket.io CORS configuration
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# Frontend URL for email links
FRONTEND_URL=http://localhost:3000
```

## Error Handling

### Connection Errors

```javascript
socket.on('connect_error', (error) => {
  if (error.message === 'Authentication required') {
    // Redirect to login
  } else if (error.message === 'Invalid token') {
    // Refresh token or logout
  } else {
    // Handle other errors
    console.error('Connection error:', error);
  }
});
```

### Reconnection

Socket.io automatically handles reconnection. You can customize the behavior:

```javascript
const socket = io(url, {
  auth: { token },
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000
});

socket.on('reconnect', (attemptNumber) => {
  console.log('Reconnected after', attemptNumber, 'attempts');
});

socket.on('reconnect_failed', () => {
  console.error('Failed to reconnect');
});
```

## Best Practices

1. **Always authenticate** - Never send sensitive data without authentication
2. **Handle disconnections** - Implement proper reconnection logic
3. **Clean up** - Disconnect socket when component unmounts
4. **Rate limiting** - Don't spam the server with events
5. **Fallback to polling** - For environments where WebSocket is blocked

## Testing

### Test Connection

```bash
# Using wscat
npx wscat -c ws://localhost:5000/socket.io/?token=YOUR_JWT_TOKEN
```

### Browser Console Test

```javascript
// In browser console after loading socket.io-client
const socket = io('http://localhost:5000', {
  auth: { token: 'your_jwt_token' }
});

socket.on('connect', () => console.log('Connected!'));
socket.on('notification', (data) => console.log('Notification:', data));
```
