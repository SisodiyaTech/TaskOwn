import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../api/task.api";
import { useToast } from "../context/ToastContext";
import {
  Layers,
  Clock,
  CheckCircle,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Calendar,
  Settings,
} from "lucide-react";

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const { error } = useToast();

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const res = await getDashboard();
      // res: { success: true, data: { total, pending, completed } }
      if (res.success && res.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error(err);
      error("Failed to load dashboard metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="border-b border-slate-800/60 pb-5">
        <div className="flex items-center gap-2 text-violet-400 font-medium text-sm font-mono uppercase tracking-wider mb-1">
          <TrendingUp className="h-4 w-4" />
          <span>Performance Analytics</span>
        </div>
        <h1 className="font-outfit text-3xl font-extrabold text-white leading-none m-0">
          Dashboard Overview
        </h1>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass rounded-2xl border border-slate-800/80 p-6 h-32 animate-pulse flex flex-col justify-between">
              <div className="h-4 bg-slate-800 rounded w-1/3"></div>
              <div className="h-8 bg-slate-800 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Total Generated Instances */}
            <div className="glass rounded-2xl border border-slate-800/80 p-6 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 bg-violet-600/5 rounded-full blur-xl group-hover:bg-violet-600/10 transition-colors"></div>
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">All Instances</span>
                <Layers className="h-5 w-5 text-slate-500" />
              </div>
              <div className="mt-4">
                <h3 className="font-outfit text-3xl font-bold text-white leading-none">
                  {stats.total}
                </h3>
                <p className="text-xs text-slate-400 mt-1">Total occurrences generated</p>
              </div>
            </div>

            {/* Pending */}
            <div className="glass rounded-2xl border border-slate-800/80 p-6 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-colors"></div>
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Active Pending</span>
                <Clock className="h-5 w-5 text-slate-500" />
              </div>
              <div className="mt-4">
                <h3 className="font-outfit text-3xl font-bold text-white leading-none">
                  {stats.pending}
                </h3>
                <p className="text-xs text-slate-400 mt-1">Awaiting completion</p>
              </div>
            </div>

            {/* Completed */}
            <div className="glass rounded-2xl border border-slate-800/80 p-6 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-colors"></div>
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Completed Tasks</span>
                <CheckCircle className="h-5 w-5 text-slate-500" />
              </div>
              <div className="mt-4">
                <h3 className="font-outfit text-3xl font-bold text-white leading-none">
                  {stats.completed}
                </h3>
                <p className="text-xs text-slate-400 mt-1">Successfully completed</p>
              </div>
            </div>

            {/* Completion rate */}
            <div className="glass rounded-2xl border border-slate-800/80 p-6 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 bg-pink-500/5 rounded-full blur-xl group-hover:bg-pink-500/10 transition-colors"></div>
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase tracking-wider">Completion Rate</span>
                <TrendingUp className="h-5 w-5 text-slate-500" />
              </div>
              <div className="mt-4">
                <h3 className="font-outfit text-3xl font-bold text-white leading-none">
                  {completionRate}%
                </h3>
                <p className="text-xs text-slate-400 mt-1">Ratio of completed tasks</p>
              </div>
            </div>
          </div>

          {/* Visual Indicators & Shortcuts */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Visual Gauge Card */}
            <div className="glass md:col-span-2 rounded-2xl border border-slate-800/80 p-6 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="font-outfit text-lg font-bold text-white mb-1">
                  Lifecycle Progress
                </h3>
                <p className="text-slate-400 text-xs">
                  A visual overview of your task lifecycle statistics. Keep the completion bar high!
                </p>
              </div>

              {/* Progress bar visual container */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-slate-500">PENDING ({stats.pending})</span>
                  <span className="font-mono text-violet-400">{completionRate}% COMPLETED</span>
                </div>
                
                {/* Horizontal Progress */}
                <div className="h-3.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-violet-600 to-pink-500 rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>
              </div>

              {/* Encouragement message */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800/60 flex items-start gap-3">
                <Sparkles className="h-5 w-5 text-violet-400 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-400 leading-relaxed">
                  {completionRate >= 80
                    ? "Exceptional consistency! You are dominating your tasks. Keep setting new blueprints."
                    : completionRate >= 50
                    ? "Great momentum. Try addressing pending items earlier in the day to increase your rate!"
                    : stats.total === 0
                    ? "No task history yet. Configure master blueprints to generate task instances."
                    : "Make sure to review today's pending list and build daily habits."}
                </p>
              </div>
            </div>

            {/* Quick Links Card */}
            <div className="glass rounded-2xl border border-slate-800/80 p-6 flex flex-col justify-between">
              <div>
                <h3 className="font-outfit text-lg font-bold text-white mb-4">
                  Quick Navigation
                </h3>
                
                <div className="space-y-2">
                  <Link
                    to="/today"
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/60 text-slate-200 hover:text-white transition-all text-xs group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-violet-400" />
                      <span className="font-medium">Go to Today's Tasks</span>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-slate-500" />
                  </Link>

                  <Link
                    to="/tasks"
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/60 text-slate-200 hover:text-white transition-all text-xs group"
                  >
                    <div className="flex items-center gap-2.5">
                      <Settings className="h-4 w-4 text-pink-400" />
                      <span className="font-medium">Configure Blueprints</span>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all text-slate-500" />
                  </Link>
                </div>
              </div>

              <div className="border-t border-slate-800/60 pt-4 mt-4">
                <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-mono">
                  <span>TaskOwn v1.0.0</span>
                  <span>Healthy Lifecycle</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
