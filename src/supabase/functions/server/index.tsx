import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Health check
app.get('/make-server-17478342/health', (c) => {
  return c.json({ status: 'ok', message: 'SubSentry API is running' });
});

// Sign up
app.post('/make-server-17478342/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error('Sign up error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.error('Sign up error:', error);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

// Get all subscriptions for a user
app.get('/make-server-17478342/subscriptions', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.error('Auth error while fetching subscriptions:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const subscriptions = await kv.getByPrefix(`subscription:${user.id}:`);
    
    return c.json({ subscriptions });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return c.json({ error: 'Failed to fetch subscriptions' }, 500);
  }
});

// Create a subscription
app.post('/make-server-17478342/subscriptions', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.error('Auth error while creating subscription:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const subscription = await c.req.json();
    const subscriptionId = subscription.id || Date.now().toString();
    const key = `subscription:${user.id}:${subscriptionId}`;

    await kv.set(key, { ...subscription, id: subscriptionId });

    return c.json({ subscription: { ...subscription, id: subscriptionId } });
  } catch (error) {
    console.error('Error creating subscription:', error);
    return c.json({ error: 'Failed to create subscription' }, 500);
  }
});

// Update a subscription
app.put('/make-server-17478342/subscriptions/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.error('Auth error while updating subscription:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const subscriptionId = c.req.param('id');
    const subscription = await c.req.json();
    const key = `subscription:${user.id}:${subscriptionId}`;

    await kv.set(key, { ...subscription, id: subscriptionId });

    return c.json({ subscription: { ...subscription, id: subscriptionId } });
  } catch (error) {
    console.error('Error updating subscription:', error);
    return c.json({ error: 'Failed to update subscription' }, 500);
  }
});

// Delete a subscription
app.delete('/make-server-17478342/subscriptions/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.error('Auth error while deleting subscription:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const subscriptionId = c.req.param('id');
    const key = `subscription:${user.id}:${subscriptionId}`;

    await kv.del(key);

    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting subscription:', error);
    return c.json({ error: 'Failed to delete subscription' }, 500);
  }
});

// Delete user account
app.delete('/account', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user?.id) {
      console.error('Auth error while deleting account:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Delete all subscriptions for the user
    try {
      const subscriptions = await kv.getByPrefix(`subscription:${user.id}:`);
      for (const sub of subscriptions) {
        await kv.del(sub.key);
      }
    } catch (error) {
      console.error('Error deleting subscriptions:', error);
      // Continue with account deletion even if subscription deletion fails
    }

    // Delete the user account using admin API
    const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);
    if (deleteError) {
      console.error('Error deleting user:', deleteError);
      return c.json({ error: deleteError.message }, 500);
    }

    return c.json({ success: true, message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting account:', error);
    return c.json({ error: 'Failed to delete account' }, 500);
  }
});

Deno.serve(app.fetch);
