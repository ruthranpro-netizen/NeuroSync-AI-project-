# Network Setup Guide for Multi-PC Demo

This guide explains how to make the Neurosync application accessible from other PCs on your local network.

## Prerequisites

- Both PCs must be on the same local network (WiFi or Ethernet)
- Ports 8000 (frontend) and 5000 (backend) should be accessible on your firewall
- Node.js must be installed on the server PC

## Getting Your Server IP Address

1. On the server PC, open **Command Prompt** (Win + R → type `cmd`)
2. Run: `ipconfig`
3. Look for the IPv4 Address (usually looks like `192.168.x.x` or `10.x.x.x`)
4. Note this down - you'll need it for other PCs

Example output:
```
IPv4 Address. . . . . . . . . . : 192.168.1.100
```

## Starting the Application

On the **server PC**:

### 1. Install Dependencies
```bash
npm install
cd server
npm install
```

### 2. Start Backend Server
```bash
cd server
npm start
```

Expected output:
```
🚀 Server running on port 5000
📍 API available at http://localhost:5000
🌐 Network access: http://192.168.1.100:5000
📱 Use http://192.168.1.100:5000 to access from other PCs
```

### 3. In another terminal, Start Frontend Dev Server
```bash
npm run dev
```

Expected output:
```
VITE v5.x.x  ready in xx ms

➜  Local:   http://localhost:8000/
➜  Network: http://192.168.1.100:8000/
```

## Accessing from Another PC

On the **client PC**:

1. Open any web browser
2. Go to: `http://<SERVER_IP>:8000`
   - Replace `<SERVER_IP>` with the IPv4 address you found earlier
   - Example: `http://192.168.1.100:8000`
3. The application will automatically connect to the backend at `http://<SERVER_IP>:5000`

Note: Do NOT use `localhost` from another PC. You must use the actual IP address.

## How It Works

### Automatic Detection
- **Frontend**: Automatically detects when accessed from a different PC and routes API calls to the same IP
- **Backend**: Listens on all network interfaces (0.0.0.0), making it accessible from any PC
- **CORS**: Configured to allow requests from any origin in development mode

### Configuration
- If needed, you can manually set the backend URL by editing `.env`:
  ```
  VITE_API_URL=http://192.168.1.100:5000
  ```

## Troubleshooting

### "Connection refused" or "Cannot reach server"
- Check that both servers are running (backend on 5000, frontend on 8000)
- Verify the server IP address is correct (use `ipconfig` on server PC)
- Ensure both PCs are on the same network
- Check firewall settings - may need to allow ports 5000 and 8000

### "CORS error" 
- Backend is configured to accept requests from any origin
- If still failing, try refreshing the page or clearing browser cache

### Can't access from mobile on same network
- Make sure you're on the same WiFi/network
- Use the same IP address but with port 8000
- Example: `http://192.168.1.100:8000`

## For Production Deployment

When deploying beyond local network:
1. Use a reverse proxy (nginx, Apache)
2. Configure proper CORS with specific origins (change `origin: '*'` in server.js)
3. Use HTTPS instead of HTTP
4. Update API_URL in AuthContext.tsx to use secure domain name
5. Set CORS to allow only your domain

## Environment Variables

Create a `.env.local` file on the server machine (alongside `server/.env`):
```
PORT=5000
NODE_ENV=development
```

Create a `.env` file in the root for frontend configuration:
```
VITE_API_URL=http://YOUR_SERVER_IP:5000
```

Leave empty to auto-detect from current hostname.
