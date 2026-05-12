export interface ITaskData{
    weekTotal: number;
    monthTotal: number;
    total: number;
    tasks: ITask[]
}

export interface ITask{
    id: string;
    title: string;
    startTime: number;
    totalTime: number;
    date: string
    userId: string;
    status: ITaskStatus;
    endTime: number;
}

export type ITaskStatus = "unstarted" | "in-progress" | "paused"