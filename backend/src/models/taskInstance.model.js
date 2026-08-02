import mongoose from "mongoose";

const taskInstanceSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    taskDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
    completedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

taskInstanceSchema.index({ task: 1, user: 1, taskDate: 1 }, { unique: true });

const TaskInstance = mongoose.model("TaskInstance", taskInstanceSchema);
export default TaskInstance;
