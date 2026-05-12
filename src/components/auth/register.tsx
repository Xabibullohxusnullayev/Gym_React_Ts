import { useAuthState } from "@/stores/auth.store";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { useForm } from "react-hook-form";
import type z from "zod";
import { registerValidation } from "@/lib/validation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/firebase";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { AlertCircleIcon } from "lucide-react";
import FillLoading from "../shared/fill-loading";
import { useUserState } from "@/stores/user.store";

const Register = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const {setUser} = useUserState()
  const { setAuth } = useAuthState();
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof registerValidation>>({
    resolver: zodResolver(registerValidation),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof registerValidation>) => {
    const { email, password } = values;
    setLoading(true);
    try {
      const res = await createUserWithEmailAndPassword(auth, email, password);
      setUser(res.user)
      navigate("/");
    } catch (error) {
      const result = error as Error;
      setError(result.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex flex-col">
        {loading && <FillLoading />}

        <h2 className="text-xl font-bold">Register</h2>

        <p className="text-muted-foreground">
          Already have an account?{" "}
          <span
            className="text-blue-500 cursor-pointer hover:underline"
            onClick={() => setAuth("login")}
          >
            Sign in
          </span>
        </p>

        <Separator className="my-3" />
        {error && (
          <Alert variant="destructive" className="max-w-md">
            <AlertCircleIcon />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="mt-2">Email Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="example@gmail.com"
                      disabled={loading}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>This is your email account</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-2 space-x-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="mt-2">Password</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="This field is required"
                        disabled={loading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      This is your private Password
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="mt-2">Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="This field is required"
                        disabled={loading}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      This is your private password
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button
              type="submit"
              className="w-full h-12 mt-4"
              disabled={loading}
            >
              Register
            </Button>
          </form>
        </Form>
      </div>
    </>
  );
};

export default Register;
