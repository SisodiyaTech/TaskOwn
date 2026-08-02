import Task from "../models/task.model.js";
import TaskInstance from "../models/taskInstance.model.js";

export const generateTodayDailyTasks = async (userId) => {

    const today = new Date();

    today.setHours(0,0,0,0);

    const tasks = await Task.find({

        user:userId,

        type:"daily",

        isActive:true

    });

    for(const task of tasks){

        let startDate;

        if(task.lastGeneratedDate){

            startDate = new Date(task.lastGeneratedDate);

            startDate.setDate(startDate.getDate()+1);

        }else{

            startDate = new Date(today);

        }

        const operations=[];

        while(startDate<=today){

            operations.push({

                updateOne:{

                    filter:{

                        task:task._id,

                        user:userId,

                        taskDate:new Date(startDate)

                    },

                    update:{

                        $setOnInsert:{

                            task:task._id,

                            user:userId,

                            taskDate:new Date(startDate),

                            status:"pending"

                        }

                    },

                    upsert:true

                }

            });

            startDate.setDate(startDate.getDate()+1);

        }

        if(operations.length){

            await TaskInstance.bulkWrite(operations);

            task.lastGeneratedDate=today;

            await task.save();

        }

    }

};

export const generateTodaySpecialTasks = async (userId) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const tasks = await Task.find({
        user: userId,
        type: "special",
        isActive: true,
        specialDate: {
            $gte: today,
            $lt: tomorrow
        }
    });

    for(const task of tasks){
        const operations = [
            {
                updateOne: {
                    filter: {
                        task: task._id,
                        user: userId,
                        taskDate: today
                    },
                    update: {
                        $setOnInsert: {
                            task: task._id,
                            user: userId,
                            taskDate: today,
                            status: "pending"
                        }
                    },
                    upsert: true
                }
            }
        ];

        await TaskInstance.bulkWrite(operations);

        task.lastGeneratedDate = today;
        await task.save();
    }
};