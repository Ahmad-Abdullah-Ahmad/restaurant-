import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './lib/auth';
import { LiveProvider } from './lib/live';
import { homeFor } from './lib/utils';
import { Spinner } from './components/ui';
import AdminLayout from './components/AdminLayout';
import Login from './pages/Login';
import Overview from './pages/admin/Overview';
import Tables from './pages/admin/Tables';
import Requests from './pages/admin/Requests';
import Orders from './pages/admin/Orders';
import POS from './pages/admin/POS';
import Delivery from './pages/admin/Delivery';
import MenuAdmin from './pages/admin/MenuAdmin';
import Deals from './pages/admin/Deals';
import ERP from './pages/admin/ERP';
import Finance from './pages/admin/Finance';
import Payroll from './pages/admin/Payroll';
import CRM from './pages/admin/CRM';
import Staff from './pages/admin/Staff';
import SettingsPage from './pages/admin/Settings';
import Kitchen from './pages/Kitchen';
import Rider from './pages/Rider';
import TableApp from './pages/guest/TableApp';
import Track from './pages/guest/Track';
import OnlineOrder from './pages/guest/OnlineOrder';

/** Route guard: must be logged in AND have permission (or role) */
function Guard({ perm, roles }) {
  const { user, loading, can } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" replace />;
  const ok = (!perm || can(perm)) && (!roles || roles.includes(user.role));
  if (!ok) return <Navigate to={homeFor(user.role)} replace />;
  return <Outlet />;
}

function StaffShell() {
  return (
    <LiveProvider>
      <Outlet />
    </LiveProvider>
  );
}

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* Guest-facing (no login) */}
      <Route path="/t/:tableId" element={<TableApp />} />
      <Route path="/track/:orderId" element={<Track />} />
      <Route path="/order" element={<OnlineOrder />} />

      {/* Staff */}
      <Route element={<Guard />}>
        <Route element={<StaffShell />}>
          <Route element={<Guard perm="kitchen:operate" />}>
            <Route path="/kitchen" element={<Kitchen />} />
          </Route>
          <Route element={<Guard roles={['rider']} />}>
            <Route path="/rider" element={<Rider />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route element={<Guard perm="dashboard:view" roles={['admin', 'manager']} />}>
              <Route index element={<Overview />} />
            </Route>
            <Route element={<Guard perm="tables:view" />}><Route path="tables" element={<Tables />} /></Route>
            <Route element={<Guard perm="requests:view" />}><Route path="requests" element={<Requests />} /></Route>
            <Route element={<Guard perm="orders:create" />}>
              <Route path="orders" element={<Orders />} />
              <Route path="pos" element={<POS />} />
            </Route>
            <Route element={<Guard perm="delivery:view" />}><Route path="delivery" element={<Delivery />} /></Route>
            <Route element={<Guard perm="menu:manage" />}>
              <Route path="menu" element={<MenuAdmin />} />
              <Route path="deals" element={<Deals />} />
            </Route>
            <Route element={<Guard perm="inventory:manage" />}><Route path="erp" element={<ERP />} /></Route>
            <Route element={<Guard perm="finance:view" />}>
              <Route path="finance" element={<Finance />} />
              <Route path="payroll" element={<Payroll />} />
            </Route>
            <Route element={<Guard perm="crm:view" />}><Route path="crm" element={<CRM />} /></Route>
            <Route element={<Guard perm="staff:view" />}><Route path="staff" element={<Staff />} /></Route>
            <Route element={<Guard perm="settings:manage" />}><Route path="settings" element={<SettingsPage />} /></Route>
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
