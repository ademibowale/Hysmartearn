import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ChainlinkPricePage from './pages/ChainlinkPricePage';
import TasksScreen from './pages/TasksScreen';
import AdminTasks from './pages/AdminTasks';
import App from './App';

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App/>} />
                <Route path="/tasks" element={<TasksScreen/>} />
        <Route path="/chainlink-price" element={<ChainlinkPricePage/>} />
                      <Route path="/admin/tasks" element={<AdminTasks/>} />
              </Routes>
    </BrowserRouter>
  );
}
