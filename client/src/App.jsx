import React from 'react'
import {BrowserRouter, Route, Routes} from "react-router-dom"
import Home from './pages/Home'
import useGetCurrentUser from './hooks/useGetCurrentUser'
import { useSelector } from 'react-redux'
import Dashboard from './pages/Dashboard'
import WebsiteEditor from './pages/Editor'
import LiveSite from './pages/LiveSite'
import Pricing from './pages/Pricing'
export const serverUrl = import.meta.env.PROD
  ? ""
  : import.meta.env.VITE_SERVER_URL || "http://localhost:8000"

function App() {
  const {notice, pending} = useGetCurrentUser()
  const {userData}=useSelector(state=>state.user)
  const workspace = userData ? <Dashboard key={userData._id}/> : pending
    ? <div role="status" className="p-10 text-muted">Loading workspace…</div> : <Home/>
  return (
   <BrowserRouter>
   {notice && <div role="status" className="bg-zinc-900 p-3 text-center text-white">{notice}</div>}
   <Routes>
    <Route path='/' element={workspace}/>
    <Route path='/dashboard' element={workspace}/>
     <Route path='/generate' element={workspace}/>
     <Route path='/editor/:id' element={userData?<WebsiteEditor/>:workspace}/>
      <Route path='/site/:id' element={<LiveSite/>}/>
       <Route path='/pricing' element={<Pricing/>}/>
   </Routes>
   </BrowserRouter>
  )
}

export default App
