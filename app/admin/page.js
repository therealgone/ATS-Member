import Header from '../../components/Header';
import Dashboard from '../../components/Dashboard';
import { isAdmin } from '../../lib/auth';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'ATS Admin', robots: { index: false } };

export default async function Admin({ searchParams }) {
  if (await isAdmin()) return <Dashboard />;
  const { error } = await searchParams;
  return (
    <div className="page">
      <Header small />
      <main className="narrow rise">
        <form className="login" method="post" action="/api/admin/login">
          <h1 className="h-page">நிர்வாகி<small>Admin login</small></h1>
          {error && <p className="alert" role="alert"><b>தவறான விவரங்கள்</b>Wrong username or password.</p>}
          <label htmlFor="user">Username</label>
          <input id="user" name="user" autoComplete="username" autoCapitalize="none" required />
          <label htmlFor="pass">Password</label>
          <input id="pass" name="pass" type="password" autoComplete="current-password" required />
          <button className="btn">உள்நுழைக · Log in</button>
        </form>
      </main>
    </div>
  );
}
