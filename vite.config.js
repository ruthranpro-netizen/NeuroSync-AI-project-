import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import os from 'os';
// Get local IP address
function getLocalIP() {
    var interfaces = os.networkInterfaces();
    for (var _i = 0, _a = Object.keys(interfaces); _i < _a.length; _i++) {
        var name_1 = _a[_i];
        for (var _b = 0, _c = interfaces[name_1]; _b < _c.length; _b++) {
            var iface = _c[_b];
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}
var localIP = getLocalIP();
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': '/src',
        },
    },
    server: {
        port: 8000,
        host: '0.0.0.0', // Listen on all interfaces
    },
    define: {
        __LOCAL_IP__: JSON.stringify(localIP),
    },
});
