import { Navigate, Route, Routes } from 'react-router-dom'
import { useStore } from './store'
import { Brand } from './components/art'
import Layout, { Overlays } from './components/Layout'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Teacher from './pages/Teacher'
import Learning from './pages/Learning'
import Teaching from './pages/Teaching'
import Wallet from './pages/Wallet'
import Wishlist from './pages/Wishlist'
import BrandPage from './pages/Brand'
import { Profile, Admin, Notifications } from './pages/Account'
import Reports from './pages/Reports'

export default function App() {
  const st = useStore(), { me } = st
  if (!me) return st.loading ? <div className="splash"><span className="brand"><Brand /></span><p className="muted">{st.t('loading')}</p></div> : <><Auth /><Overlays /></>
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="teacher/:id" element={<Teacher />} />
        <Route path="learning" element={<Learning />} />
        <Route path="teaching" element={<Teaching />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="profile" element={<Profile />} />
        <Route path="admin" element={<Admin />} />
        <Route path="reports" element={<Reports />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="brand" element={<BrandPage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  )
}
