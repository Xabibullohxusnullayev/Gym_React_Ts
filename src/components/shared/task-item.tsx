import { Card } from "../ui/card";
import { MdOutlineTaskAlt } from "react-icons/md";
import { HiStatusOnline } from "react-icons/hi";
import { CiPause1, CiPlay1 } from "react-icons/ci";
import { Button } from "../ui/button";
import { Edit2, Trash } from "lucide-react";
import type { ITask, ITaskData } from "@/types";
import { RxReload } from "react-icons/rx";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/firebase";
import FillLoading from "./fill-loading";
import type { QueryObserverResult } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

interface Props {
  task: ITask;
  onStartEditing: () => void;
onDelete: () => void;
  refetch: () => Promise<QueryObserverResult<ITaskData, Error>>;
}

const TaskItem = ({ task, onStartEditing, onDelete, refetch }: Props) => {
  const [loading, setLoading] = useState(false);

  const activeColor = useMemo(() => {
    switch (task.status) {
      case "unstarted":
        return "text-blue-500";
      case "in-progress":
        return "text-green-500";
      case "paused":
        return "text-yellow-500";
      default:
        return "text-gray-500";
    }
  }, [task.status]);

  const onStart = async () => {
    const ref = doc(db, "tasks", task.id);
    setLoading(true);
    try {
      await updateDoc(ref, {
        status: "in-progress",
        startTime: Date.now(),
      });
      refetch().finally(() => setLoading(false));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "An error occurred");
    }
  };
  const onPause = async () => {
    const ref = doc(db, "tasks", task.id);
    setLoading(true);
    try {
      const elapsed = task.startTime ? Date.now() - task.startTime : 0;
      const newTotalTime = (task.totalTime || 0) + elapsed;
      await updateDoc(ref, {
        status: "paused",
        endTime: Date.now(),
        totalTime: newTotalTime,
      });
      refetch().finally(() => setLoading(false));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "An error occurred");
    }
  };
  const renderBtns = () => {
    switch (task.status) {
      case "unstarted":
        return (
          <Button
            variant={"ghost"}
            size={"icon"}
            className="w-8 h-8"
            onClick={onStart}
          >
            <CiPlay1 className="w-5 h-5 text-indigo-500" />
          </Button>
        );
      case "in-progress":
        return (
          <Button
            variant={"ghost"}
            size={"icon"}
            className="w-8 h-8"
            onClick={onPause}
          >
            <CiPause1 className="w-5 h-5 text-indigo-500" />
          </Button>
        );
      case "paused":
        return (
          <Button variant={"ghost"} size={"icon"} className="w-8 h-8" onClick={onStart}>
            <RxReload className="w-5 h-5 text-indigo-500" />
          </Button>
        );
      default:
        break;
    }
  };
  return (
    <Card className="w-full p-4 shadow-md grid grid-cols-5 items-center relative">
      {loading && <FillLoading />}
      <div className="flex gap-1 items-center col-span-2">
        <MdOutlineTaskAlt className="text-blue-500" />
        <span className="capitalize">{task.title}</span>
      </div>
      <div className="flex gap-1 items-center col-span-2">
        <HiStatusOnline className={activeColor}/>
        <span className={cn("capitalize text-sm")}>{task.status}</span>
      </div>
      <div className="flex gap-1 items-center justify-end">
        {renderBtns()}
        <Button
          variant={"secondary"}
          size={"icon"}
          className="w-8 h-8"
          onClick={onStartEditing}
        >
          <Edit2 className="w-5 h-5" />
        </Button>
        <Button
          variant={"destructive"}
          size={"icon"}
          className="w-8 h-8"
          onClick={onDelete}
        >
          <Trash className="w-5 h-5" />
        </Button>
      </div>
    </Card>
  );
};

export default TaskItem;
