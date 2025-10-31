"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useTRPC } from "@/trpc/client";
import { ListTodo, Plus, Trash2, Edit, Calendar, Clock } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";

const todoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});

type TodoFormValues = z.infer<typeof todoSchema>;

interface Todo {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function Todo() {
  const [isPending, startTransition] = useTransition();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const { data: todos = [], isLoading } = useQuery(
    trpc.getTodos.queryOptions(),
  );

  const createTodoMutation = useMutation(
    trpc.createTodo.mutationOptions({
      onSuccess: () => {
        toast.success("Todo created successfully!");
        setIsDialogOpen(false);
        form.reset();
        queryClient.invalidateQueries(trpc.getTodos.queryOptions());
      },
      onError: (error) => {
        toast.error(error.message || "Failed to create todo");
      },
    }),
  );

  const updateTodoMutation = useMutation(
    trpc.updateTodo.mutationOptions({
      onSuccess: () => {
        toast.success("Todo updated successfully!");
        setIsDialogOpen(false);
        setEditingTodo(null);
        form.reset();
        queryClient.invalidateQueries(trpc.getTodos.queryOptions());
      },
      onError: (error) => {
        toast.error(error.message || "Failed to update todo");
      },
    }),
  );

  const deleteTodoMutation = useMutation(
    trpc.deleteTodo.mutationOptions({
      onSuccess: () => {
        toast.success("Todo deleted successfully!");
        queryClient.invalidateQueries(trpc.getTodos.queryOptions());
      },
      onError: (error) => {
        toast.error(error.message || "Failed to delete todo");
      },
    }),
  );

  const toggleTodoMutation = useMutation(
    trpc.toggleTodo.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries(trpc.getTodos.queryOptions());
      },
      onError: (error) => {
        toast.error(error.message || "Failed to toggle todo");
      },
    }),
  );

  const form = useForm<TodoFormValues>({
    resolver: zodResolver(todoSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const onSubmit = (data: TodoFormValues) => {
    startTransition(() => {
      if (editingTodo) {
        updateTodoMutation.mutate({
          id: editingTodo.id,
          title: data.title,
          description: data.description,
        });
      } else {
        createTodoMutation.mutate({
          title: data.title,
          description: data.description,
        });
      }
    });
  };

  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    form.reset({
      title: todo.title,
      description: todo.description || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    startTransition(() => {
      deleteTodoMutation.mutate({ id });
    });
  };

  const handleToggle = (id: string, completed: boolean) => {
    startTransition(() => {
      toggleTodoMutation.mutate({ id, completed });
    });
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingTodo(null);
    form.reset();
  };

  const handleNewTodo = () => {
    setEditingTodo(null);
    form.reset();
    setIsDialogOpen(true);
  };

  const completedCount = todos.filter((t) => t.completed).length;
  const totalCount = todos.length;

  return (
    <div className="container mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-3xl font-bold">
            <ListTodo className="h-8 w-8" />
            My Todos
          </h1>
          <p className="text-muted-foreground">
            Manage your tasks and stay organized
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewTodo}>
              <Plus className="mr-2 h-4 w-4" />
              New Todo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingTodo ? "Edit Todo" : "Create New Todo"}
              </DialogTitle>
              <DialogDescription>
                {editingTodo
                  ? "Update your todo details below"
                  : "Add a new todo to your list"}
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter todo title"
                          {...field}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter todo description (optional)"
                          rows={3}
                          {...field}
                          disabled={isPending}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDialogClose}
                    disabled={isPending}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending
                      ? editingTodo
                        ? "Updating..."
                        : "Creating..."
                      : editingTodo
                        ? "Update"
                        : "Create"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Progress</CardTitle>
          <CardDescription>
            {completedCount} of {totalCount} tasks completed
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-secondary h-2 overflow-hidden rounded-full">
            <div
              className="bg-primary h-full transition-all"
              style={{
                width:
                  totalCount > 0
                    ? `${(completedCount / totalCount) * 100}%`
                    : "0%",
              }}
            />
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Loading todos...</p>
          </CardContent>
        </Card>
      ) : todos.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <ListTodo className="text-muted-foreground mx-auto mb-4 h-12 w-12" />
            <p className="text-muted-foreground">
              No todos yet. Create your first one!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {todos.map((todo) => (
            <Card key={todo.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex flex-1 items-center gap-3">
                    <Switch
                      checked={todo.completed}
                      onCheckedChange={(checked) =>
                        handleToggle(todo.id, checked)
                      }
                      disabled={isPending}
                    />
                    <div className="flex-1 space-y-1">
                      <h3
                        className={`font-medium ${
                          todo.completed
                            ? "text-muted-foreground line-through"
                            : ""
                        }`}
                      >
                        {todo.title}
                      </h3>
                      {todo.description && (
                        <p className="text-muted-foreground text-sm">
                          {todo.description}
                        </p>
                      )}
                      <div className="text-muted-foreground flex items-center gap-4 text-xs">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(todo.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(todo.updatedAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(todo)}
                      disabled={isPending}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(todo.id)}
                      disabled={isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
