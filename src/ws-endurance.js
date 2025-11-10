// src/ws-endurance.js
const path = require('path');

module.exports = {
  config: {
    target: 'wss://websocket.vantagebb.io',
    processor: path.join(__dirname, 'ws-try.js'),
    phases: [
      { name: 'endurance-5users', duration: '10s', arrivalCount: 5 },
    ],
  },
  scenarios: [
    {
      name: 'WebSocket Endurance Test',
      engine: 'ws',
      flow: [
        { function: 'generateToken' },
        { connect: { target: '{{ context.vars.wsUrl }}' } },
        { send: '{ "action": "seed" }' },
      ],
    },
  ],
};
