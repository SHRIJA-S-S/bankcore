import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppShell } from './components/layout/AppShell';
import { AdminOnly, CustomerOnly, PublicOnly, RequireAuth } from './routes/guards';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { AccountsPage } from './pages/AccountsPage';
import { AccountDetailPage } from './pages/AccountDetailPage';
import { TransferPage } from './pages/TransferPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminAccountsPage } from './pages/admin/AdminAccountsPage';
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<PublicOnly />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            <Route element={<RequireAuth />}>
              <Route element={<AppShell />}>
                <Route element={<CustomerOnly />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="/accounts" element={<AccountsPage />} />
                  <Route path="/accounts/:accountNumber" element={<AccountDetailPage />} />
                  <Route path="/transfer" element={<TransferPage />} />
                </Route>

                <Route path="/profile" element={<ProfilePage />} />

                <Route element={<AdminOnly />}>
                  <Route path="/admin" element={<AdminOverviewPage />} />
                  <Route path="/admin/customers" element={<AdminCustomersPage />} />
                  <Route path="/admin/accounts" element={<AdminAccountsPage />} />
                  <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
