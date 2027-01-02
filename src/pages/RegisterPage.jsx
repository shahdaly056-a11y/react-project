import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as loginUser, register } from '../api/auth';

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const { login: saveRegister } = useAuth();
  const navigate = useNavigate();


    const mutation = useMutation({
      mutationFn: register,
      onSuccess: async (registerData) => {
        const registerToken =
          registerData?.accessToken ??
          registerData?.token ??
          registerData?.jwt ??
          registerData?.jwtToken ??
          registerData?.data?.accessToken ??
          registerData?.data?.token;
        const data = registerToken
          ? registerData
          : await loginUser({ email: email.trim(), password });
        const returnedUser = data?.user ?? data?.result ?? data?.data?.user ?? data?.data?.result;
        saveRegister({
          ...data,
          user: {
            ...(returnedUser || {}),
            email: returnedUser?.email || data?.email || email.trim(),
          },
        });
        navigate('/bookmarks', { replace: true });
      },
    });
  


  function handleSubmit(e) {
    e.preventDefault();

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      setFormError('Please fill in all fields');
      return;
    }

    setFormError('');
    mutation.mutate({
      email: email.trim(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
    });
  }

  const inputClassName = 'w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100';

  return (
    <main className="grid min-h-[calc(100vh-80px)] place-items-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/70 sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-bold text-white shadow-lg shadow-indigo-200">
            B
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Create account</h1>
          <p className="mt-2 text-sm text-slate-500">Join us and start saving your bookmarks</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="mb-2 block text-sm font-semibold text-slate-700">First name</label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Ahmed"
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="lastName" className="mb-2 block text-sm font-semibold text-slate-700">Last name</label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Mohamed"
                className={inputClassName}
              />
            </div>
          </div>

          <div>
            <label htmlFor="registerEmail" className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
            <input
              id="registerEmail"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="registerPassword" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
            <input
              id="registerPassword"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className={inputClassName}
            />
          </div>

          {formError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>
          )}

          {mutation.isError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {mutation.error?.response?.data?.message ||
                mutation.error?.response?.data?.title ||
                mutation.error?.message ||
                'Registration failed'}
            </p>
          )}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {mutation.isPending ? 'Registering...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline">
            Login here
          </Link>
        </p>
      </section>
    </main>
  );
}
