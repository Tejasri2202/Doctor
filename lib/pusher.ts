import Pusher from 'pusher-js';

// Validate environment variables
const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

if (!pusherKey) {
  console.error('NEXT_PUBLIC_PUSHER_KEY is not defined in environment variables');
}

if (!pusherCluster) {
  console.error('NEXT_PUBLIC_PUSHER_CLUSTER is not defined in environment variables');
}

// Only initialize Pusher if key is available
export const pusherClient = pusherKey && pusherCluster
  ? new Pusher(pusherKey, {
    cluster: pusherCluster,
    authEndpoint: '/api/pusher/auth',
    auth: {
      headers: {
        'Content-Type': 'application/json',
      },
    },
  })
  : null as any; // Fallback to null if keys are missing