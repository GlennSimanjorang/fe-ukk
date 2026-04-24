import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from 'src/components/ui/button';
import { Checkbox } from 'src/components/ui/checkbox';
import { Input } from 'src/components/ui/input';
import { Label } from 'src/components/ui/label';
import { useAuth } from 'src/context/AuthContext';

import React from 'react';

function AuthLogin(): React.JSX.Element {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [identifier, setIdentifier] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [rememberDevice, setRememberDevice] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError('');

    /* ---- Basic validation ---- */
    const trimmedIdentifier = identifier.trim();
    if (trimmedIdentifier.length === 0) {
      setError('Email or username is required.');
      return;
    }
    if (password.length === 0) {
      setError('Password is required.');
      return;
    }

    /* ---- Call API ---- */
    setIsLoading(true);
    try {
      await login(
        { identifier: trimmedIdentifier, password },
        { rememberDevice }
      );
      void navigate('/');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Login failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <form className="mt-6" onSubmit={(e) => void handleSubmit(e)}>
        {/* ---- Error banner ---- */}
        {error.length > 0 && (
          <div className="mb-4 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {/* ---- Identifier field ---- */}
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="identifier">Email or Username</Label>
          </div>
          <Input
            id="identifier"
            type="text"
            placeholder="admin@parkieee.local"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            disabled={isLoading}
            autoComplete="username"
          />
        </div>

        {/* ---- Password field ---- */}
        <div className="mb-4">
          <div className="mb-2 block">
            <Label htmlFor="userpwd">Password</Label>
          </div>
          <Input
            id="userpwd"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="current-password"
          />
        </div>

        {/* ---- Remember / Forgot ---- */}
        <div className="flex justify-between my-5">
          <div className="flex items-center gap-2">
            <Checkbox
              id="accept"
              className="checkbox"
              checked={rememberDevice}
              onCheckedChange={(checked) => setRememberDevice(checked === true)}
              disabled={isLoading}
            />
            <Label
              htmlFor="accept"
              className="opacity-90 font-normal cursor-pointer"
            >
              Remember this Device
            </Label>
          </div>
          <Link to={'/'} className="text-primary text-sm font-medium">
            Forgot Password ?
          </Link>
        </div>

        {/* ---- Submit ---- */}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </>
  );
}

export default AuthLogin;
