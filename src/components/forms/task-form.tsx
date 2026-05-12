import { taskValidation } from "@/lib/validation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { useState } from "react";
import { Button } from "../ui/button";
import { useUserState } from "@/stores/user.store";
import { toast } from "sonner";
import FillLoading from "../shared/fill-loading";

interface Props{
  title?: string
  isEdit?: boolean
  onClose?: ()=> void
  handler: (values: z.infer<typeof taskValidation>)=> Promise<void | null>
}

const TaskForm = ({title="", handler, isEdit, onClose}: Props) => {
  const [loading, setLoading] = useState(false);
  const {user} = useUserState()

  const form = useForm<z.infer<typeof taskValidation>>({
    resolver: zodResolver(taskValidation),
    defaultValues: {
      title
    },
  });

  const onSubmit = async (values: z.infer<typeof taskValidation>) => {
    setLoading(true)
    if(!user) return null;
    const promise = handler(values).finally(()=> setLoading(false))

    toast.promise(promise, {
      loading: "Adding task...",
      success: "Task added successfully!",
      error: "Something went wrong"
    })
  };

  return (
    <div>
      {loading && <FillLoading />}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Enter your task title"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-end mt-3 gap-2">
            {isEdit && (
            <Button type="button" variant={'destructive'} disabled={loading} onClick={onClose}>Cancel</Button>
            )}
            <Button type="submit" disabled={loading}>Submit</Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default TaskForm;