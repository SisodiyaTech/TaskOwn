import React, { useEffect } from "react";
import { useTasks } from "../../hooks/useTasks";
import { useAuth } from "../../hooks/useAuth";
import Card, { CardContent } from "../../components/ui/Card";
import { StatsSkeleton, TaskSkeleton } from "../../components/ui/Skeleton";
import { motion, AnimatePresence } from "framer-motion";
import {
  ListTodo,
  CheckCircle2,
  Clock,
  Calendar,
  CheckSquare,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";

export const Dashboard = () => {
  const { user } = useAuth();
  const {
    todayTasks,
    dashboardStats,
    loadingToday,
    loadingStats,
    fetchTodayTasks,
    fetchDashboardStats,
    completeTaskInstance,
  } = useTasks();

  useEffect(() => {
    fetchTodayTasks();
    fetchDashboardStats();
  }, [fetchTodayTasks, fetchDashboardStats]);

  const handleComplete = async (instanceId) => {
    await completeTaskInstance(instanceId);
  };

  const statItems = [
    {
      label: "Total Today",
      value: dashboardStats.total,
      icon: <ListTodo className="text-blue-500" size={24} />,
      gradient: "from-blue-500/10 to-indigo-500/10",
      border: "border-blue-500/25",
    },
    {
      label: "Pending",
      value: dashboardStats.pending,
      icon: <Clock className="text-yellow-500" size={24} />,
      gradient: "from-yellow-500/10 to-amber-500/10",
      border: "border-yellow-500/25",
    },
    {
      label: "Completed",
      value: dashboardStats.completed,
      icon: <CheckCircle2 className="text-green-500" size={24} />,
      gradient: "from-green-500/10 to-emerald-500/10",
      border: "border-green-500/25",
    },
  ];

  // Calculate progress percentage
  const progressPercent =
    dashboardStats.total > 0
      ? Math.round((dashboardStats.completed / dashboardStats.total) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Heading */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-950 dark:text-white m-0">
            Welcome back, {user?.username}!
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Here's your checklist and progress for today.
          </p>
        </div>
        <Link
          to="/tasks"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-lg shadow-purple-600/25 transition-all duration-200"
        >
          <Plus size={18} />
          <span>Add Master Task</span>
        </Link>
      </div>

      {/* Stats Cards Grid */}
      {loadingStats ? (
        <StatsSkeleton />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {statItems.map((item, idx) => (
            <Card
              key={idx}
              className={`relative overflow-hidden border ${item.border}`}
            >
              {/* Background gradient blur */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${item.gradient} opacity-50 pointer-events-none`}
              />
              <CardContent className="flex items-center justify-between relative z-10">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {item.label}
                  </p>
                  <p className="text-3xl font-bold text-gray-950 dark:text-white">
                    {item.value}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm border border-gray-100 dark:border-white/5">
                  {item.icon}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Progress Bar Component */}
      {!loadingStats && dashboardStats.total > 0 && (
        <Card className="border border-purple-500/10">
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center text-sm font-medium">
              <span className="text-gray-500 dark:text-gray-400">Today's Progress</span>
              <span className="text-purple-600 dark:text-purple-400">{progressPercent}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-800 h-3 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="bg-purple-600 h-full rounded-full"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tasks Checklist */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-950 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-2 m-0">
          Today's Tasks
        </h2>

        {loadingToday ? (
          <div className="space-y-3">
            <TaskSkeleton />
            <TaskSkeleton />
            <TaskSkeleton />
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {todayTasks.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-16 px-4 glass rounded-2xl border border-dashed border-gray-200 dark:border-gray-800/80 text-center"
                >
                  <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 mb-4 border border-purple-500/20">
                    <CheckSquare size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-gray-950 dark:text-white">
                    No pending tasks!
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
                    You have finished all today's tasks or haven't scheduled any. Add repeating daily or special tasks in the configuration screen.
                  </p>
                  <Link
                    to="/tasks"
                    className="mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium transition-all shadow-md shadow-purple-500/10"
                  >
                    Manage Master Tasks
                  </Link>
                </motion.div>
              ) : (
                todayTasks.map((taskInstance) => (
                  <motion.div
                    key={taskInstance._id}
                    initial={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 200, height: 0, marginBottom: 0, padding: 0 }}
                    transition={{ duration: 0.35 }}
                    className="glass border border-white/5 rounded-xl p-4 flex items-center justify-between scale-hover"
                  >
                    <div className="flex items-center space-x-4 min-w-0 flex-1">
                      {/* Check Button Wrapper */}
                      <button
                        onClick={() => handleComplete(taskInstance._id)}
                        className="flex-shrink-0 h-6 w-6 rounded-lg border-2 border-purple-500/40 hover:border-purple-500 dark:border-purple-500/30 dark:hover:border-purple-400 hover:bg-purple-500/10 flex items-center justify-center transition-all cursor-pointer group"
                      >
                        <CheckSquare
                          size={14}
                          className="text-purple-500 dark:text-purple-400 scale-0 group-hover:scale-100 transition-transform duration-150"
                        />
                      </button>

                      {/* Task Info */}
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-gray-950 dark:text-white truncate">
                          {taskInstance.task?.title}
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                          {taskInstance.task?.description || "No description provided."}
                        </p>
                      </div>
                    </div>

                    {/* Task Date Type Tag */}
                    <div className="flex items-center space-x-2.5 ml-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider ${
                          taskInstance.task?.type === "daily"
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
                            : "bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20"
                        }`}
                      >
                        {taskInstance.task?.type === "daily" ? (
                          "Daily"
                        ) : (
                          <span className="flex items-center space-x-1">
                            <Calendar size={10} />
                            <span>Special</span>
                          </span>
                        )}
                      </span>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};
export default Dashboard;
