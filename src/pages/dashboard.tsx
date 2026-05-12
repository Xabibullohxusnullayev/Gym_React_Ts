import TaskForm from "@/components/forms/task-form";
import FillLoading from "@/components/shared/fill-loading";
import TaskItem from "@/components/shared/task-item";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { db } from "@/firebase";
import type { taskValidation } from "@/lib/validation";
import { TaskService } from "@/service/task.service";
import { useUserState } from "@/stores/user.store";
import type { ITask } from "@/types/index";
import { useQuery } from "@tanstack/react-query";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { AlertCircleIcon, BadgePlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { addMilliseconds, addMinutes, format } from "date-fns";
import type z from "zod";

const Dashboard = () => {
  const [deleting, setDeleting] = useState(false);
  const [edit, setEdit] = useState(false);
  const [currentTask, setCurrentTask] = useState<ITask | null>(null);
  const [open, setOpen] = useState(false);
  const { user } = useUserState();

  const { isPending, error, data, refetch } = useQuery({
    queryKey: ["tasks-data"],
    queryFn: () => TaskService.getTasks(),
  });

  const onAdd = async ({ title }: z.infer<typeof taskValidation>) => {
    try {
      await addDoc(collection(db, "tasks"), {
        title,
        status: "unstarted",
        startTime: null,
        endTime: null,
        userId: user?.uid,
      });
      await refetch();
    } finally {
      setOpen(false);
    }
  };
  const onUpdate = async ({ title }: z.infer<typeof taskValidation>) => {
    if (!user) return null;
    if (!currentTask) return null;
    const ref = doc(db, "tasks", currentTask.id);
    const promise = await updateDoc(ref, { title })
      .then(() => refetch())
      .finally(() => setEdit(false))
      .catch((e) => {
        toast.error("Failed to update task");
        console.log(e);
      });
    return promise;
  };

  const onDelete = async (id: string) => {
    setDeleting(true);
    const promise = deleteDoc(doc(db, "tasks", id))
      .then(() => Promise.resolve(refetch()))
      .finally(() => setDeleting(false));
    toast.promise(promise, {
      loading: "Deleting task...",
      success: "Task deleted successfully!",
      error: "Failed to delete task",
    });
  };
  const onStartEditing = (task: ITask) => {
    setEdit(true);
    setCurrentTask(task);
  };

  const formatDate = (time: number) => {
    const date = addMilliseconds(new Date(0), time);
    const formattedData = format(
      addMinutes(date, date.getTimezoneOffset()),
      "HH:mm:ss"
    );
    return formattedData;
  };
  return (
    <>
      <div className="h-screen max-w-6xl mx-auto flex items-center max-md:px-6 max-md:pt-[8vh]">
        <div className="grid lg:grid-cols-2 grid-cols-1 w-full gap-8">
          <div className="flex flex-col space-y-3">
            <div className="w-full p-4 rounded-md flex justify-between bg-gradient-to-t from-background to-secondary">
              <div className="text-2xl font-bold">Trainings</div>
              <Button size={"icon"} onClick={() => setOpen(true)}>
                <BadgePlus />
              </Button>
            </div>
            <Separator />
            <div className="w-full p-4 rounded-md flex justify-between bg-gradient-to-b from-background relative min-h-60">
              {(isPending || deleting) && <FillLoading />}
              {error && (
                <Alert variant="destructive" className="w-full">
                  <AlertCircleIcon />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error.message}</AlertDescription>
                </Alert>
              )}
              {data && (
                <div className="flex flex-col space-y-3 relative w-full">
                  {!edit &&
                    data.tasks.map((task) => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onStartEditing={() => onStartEditing(task)}
                        onDelete={() => onDelete(task.id)}
                        refetch={refetch}
                      />
                    ))}
                  {edit && (
                    <TaskForm
                      title={currentTask?.title}
                      isEdit={true}
                      onClose={() => setEdit(false)}
                      handler={
                        onUpdate as (
                          values: z.infer<typeof taskValidation>
                        ) => Promise<void | null>
                      }
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col space-y-3 w-full">
            <div className="p-4 rounded-md bg-linear-to-tr from-blue-900 to-background relative h-24">
              <div className="text-2xl font-bold">Total Week</div>
              {isPending ? (
                <FillLoading />
              ) : (
                data && (
                  <div className="text-3xl font-bold">
                    {formatDate(data.weekTotal)}
                  </div>
                )
              )}
            </div>
            <div className="p-4 rounded-md bg-linear-to-tr from-secondary to-background relative h-24">
              <div className="text-2xl font-bold">Total Month</div>
              {isPending ? (
                <FillLoading />
              ) : (
                data && (
                  <div className="text-3xl font-bold">
                    {formatDate(data.monthTotal)}
                  </div>
                )
              )}
            </div>
            <div className="p-4 rounded-md bg-linear-to-tr from-destructive/90 to-background relative h-24">
              <div className="text-2xl font-bold">Total Time</div>
              {isPending ? (
                <FillLoading />
              ) : (
                data && (
                  <div className="text-3xl font-bold">
                    {formatDate(data.total)}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a new task</DialogTitle>
          </DialogHeader>
          <Separator />
          <TaskForm
            handler={
              onAdd as (
                values: z.infer<typeof taskValidation>
              ) => Promise<void | null>
            }
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Dashboard;
