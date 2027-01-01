// app/resume/_components/entry-form.jsx
"use client";

import { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, isValid, parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { entrySchema } from "@/app/lib/schema";
import { Sparkles, PlusCircle, X, Pencil, Save, Loader2 } from "lucide-react";
import { improveWithAI } from "@/actions/resume";
import { toast } from "sonner";
import useFetch from "@/hooks/use-fetch";

const formatDisplayDate = (dateString) => {
  if (!dateString) return "";
  const parsed = parse(dateString, "yyyy-MM", new Date());
  return isValid(parsed) ? format(parsed, "MMM yyyy") : dateString;
};

const toMonthInputValue = (dateString) => {
  if (!dateString) return "";
  if (/^\d{4}-\d{2}$/.test(dateString)) return dateString;
  const parsed = parse(dateString, "MMM yyyy", new Date());
  return isValid(parsed) ? format(parsed, "yyyy-MM") : "";
};

const EMPTY_VALUES = {
  title: "",
  organization: "",
  startDate: "",
  endDate: "",
  description: "",
  current: false,
};

export function EntryForm({ type, entries = [], onChange }) {
  const checkboxId = useId();
  const [isAdding, setIsAdding] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);

  const {
    register,
    handleSubmit: handleValidation,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: EMPTY_VALUES,
  });

  const current = watch("current");
  const isFormOpen = isAdding || editingIndex !== null;

  const closeForm = () => {
    reset(EMPTY_VALUES);
    setIsAdding(false);
    setEditingIndex(null);
  };

  const handleSaveEntry = handleValidation((data) => {
    const formattedEntry = {
      ...data,
      startDate: formatDisplayDate(data.startDate),
      endDate: data.current ? "" : formatDisplayDate(data.endDate),
    };

    if (editingIndex !== null) {
      const updated = entries.map((item, i) =>
        i === editingIndex ? formattedEntry : item
      );
      onChange(updated);
      toast.success(`${type} entry updated`);
    } else {
      onChange([...entries, formattedEntry]);
    }

    closeForm();
  });

  const handleStartEdit = (index) => {
    const item = entries[index];
    if (!item) return;
    setIsAdding(false);
    setEditingIndex(index);
    reset({
      title: item.title || "",
      organization: item.organization || "",
      startDate: toMonthInputValue(item.startDate),
      endDate: item.current ? "" : toMonthInputValue(item.endDate),
      description: item.description || "",
      current: Boolean(item.current),
    });
  };

  const handleDelete = (index) => {
    const newEntries = entries.filter((_, i) => i !== index);
    onChange(newEntries);
    if (editingIndex === index) {
      closeForm();
    } else if (editingIndex !== null && index < editingIndex) {
      setEditingIndex(editingIndex - 1);
    }
  };

  const {
    loading: isImproving,
    fn: improveWithAIFn,
    data: improvedContent,
  } = useFetch(improveWithAI);

  useEffect(() => {
    if (improvedContent && !isImproving) {
      setValue("description", improvedContent);
      toast.success("Description improved successfully!");
    }
  }, [improvedContent, isImproving, setValue]);

  const handleImproveDescription = async () => {
    const description = watch("description");
    if (!description) {
      toast.error("Please enter a description first");
      return;
    }

    await improveWithAIFn({
      current: description,
      type: type.toLowerCase(),
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {entries.map((item, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {item.title} @ {item.organization}
              </CardTitle>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  variant="outline"
                  size="icon"
                  type="button"
                  title={`Edit ${type}`}
                  onClick={() => handleStartEdit(index)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  type="button"
                  title={`Delete ${type}`}
                  onClick={() => handleDelete(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {item.current
                  ? `${item.startDate} - Present`
                  : `${item.startDate} - ${item.endDate}`}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm">
                {item.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingIndex !== null ? `Edit ${type}` : `Add ${type}`}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Input placeholder="Title/Position" {...register("title")} />
                {errors.title && (
                  <p className="text-sm text-red-500">{errors.title.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Input
                  placeholder="Organization/Company"
                  {...register("organization")}
                />
                {errors.organization && (
                  <p className="text-sm text-red-500">
                    {errors.organization.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Input type="month" {...register("startDate")} />
                {errors.startDate && (
                  <p className="text-sm text-red-500">
                    {errors.startDate.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Input
                  type="month"
                  {...register("endDate")}
                  disabled={current}
                />
                {errors.endDate && (
                  <p className="text-sm text-red-500">
                    {errors.endDate.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id={checkboxId}
                {...register("current")}
                onChange={(e) => {
                  setValue("current", e.target.checked);
                  if (e.target.checked) {
                    setValue("endDate", "");
                  }
                }}
              />
              <label htmlFor={checkboxId} className="text-sm cursor-pointer">
                Current {type}
              </label>
            </div>

            <div className="space-y-2">
              <Textarea
                placeholder={`Description of your ${type.toLowerCase()}`}
                className="h-32"
                {...register("description")}
              />
              {errors.description && (
                <p className="text-sm text-red-500">
                  {errors.description.message}
                </p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleImproveDescription}
              disabled={isImproving || !watch("description")}
            >
              {isImproving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Improving...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Improve with AI
                </>
              )}
            </Button>
          </CardContent>
          <CardFooter className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={closeForm}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveEntry}>
              {editingIndex !== null ? (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              ) : (
                <>
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Entry
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      )}

      {!isFormOpen && (
        <Button
          type="button"
          className="w-full"
          variant="outline"
          onClick={() => {
            reset(EMPTY_VALUES);
            setIsAdding(true);
          }}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add {type}
        </Button>
      )}
    </div>
  );
}
