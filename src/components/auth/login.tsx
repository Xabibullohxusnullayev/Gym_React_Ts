import { useAuthState } from "@/stores/auth.store";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { useForm } from "react-hook-form";
import type z from "zod";
import { loginSchema } from "@/lib/validation";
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
import { Button } from "../ui/button";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useState } from "react";
import { auth } from "@/firebase";
import { useNavigate } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { AlertCircleIcon } from "lucide-react";
import FillLoading from "../shared/fill-loading";
import { useUserState } from "@/stores/user.store";

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setAuth } = useAuthState();
  const {setUser} = useUserState()
  const navigate = useNavigate();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    const { email, password } = values;

    setLoading(true);
    try {
      const res = await signInWithEmailAndPassword(auth, email, password);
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

        <h2 className="text-xl font-bold">Login</h2>
        <p className="text-muted-foreground">
          You don't have an account? {"  "}
          <span
            className="text-blue-500 cursor-pointer hover:underline"
            onClick={() => setAuth("register")}
          >
            Sing up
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
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email Address</FormLabel>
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
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="mt-2">Password</FormLabel>
                <FormControl>
                  <Input
                    placeholder="This field is required"
                    type="password"
                    disabled={loading}
                    {...field}
                  />
                </FormControl>
                <FormDescription>This is your private password</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div>
            <Button
              className="h-12 w-full mt-2"
              type="submit"
              disabled={loading}
            >
              Submit
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
};

export default Login;
