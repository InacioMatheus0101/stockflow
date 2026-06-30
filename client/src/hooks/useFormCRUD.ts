import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { toast } from "sonner";

interface UseFormCRUDOptions {
  id?: number;
  createSchema: any;
  editSchema: any;
  onLoad?: (id: number) => Promise<any>;
  onCreate?: (data: any) => Promise<any>;
  onUpdate?: (id: number, data: any) => Promise<any>;
  onSuccess?: (isEdit: boolean) => void;
  redirectTo: string;
  entityName: string;
}

export function useFormCRUD({
  id,
  createSchema,
  editSchema,
  onLoad,
  onCreate,
  onUpdate,
  onSuccess,
  redirectTo,
  entityName,
}: UseFormCRUDOptions) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!id);

  const form = useForm({
    resolver: zodResolver(id ? editSchema : createSchema) as any,
    mode: "onBlur",
  });

  useEffect(() => {
    if (id && onLoad) {
      onLoad(id)
        .then((data) => {
          form.reset(data);
        })
        .catch((error) => {
          const message = error.response?.data?.message || `Erro ao carregar ${entityName}`;
          toast.error(message);
          setLocation(redirectTo);
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, [id, onLoad, form, redirectTo, setLocation, entityName]);

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      if (id && onUpdate) {
        const payload = removeEmptyFields(data);
        await onUpdate(id, payload);
        toast.success(`${entityName} atualizado com sucesso!`);
      } else if (onCreate) {
        await onCreate(data);
        toast.success(`${entityName} criado com sucesso!`);
      }
      onSuccess?.(!!id);
      setLocation(redirectTo);
    } catch (error: any) {
      const message = error.response?.data?.message || `Erro ao salvar ${entityName}`;
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    loading,
    initialLoading,
    onSubmit,
    isDirty: form.formState.isDirty,
    isEdit: !!id,
  };
}

function removeEmptyFields(data: any): any {
  const result: any = {};
  for (const [key, value] of Object.entries(data || {})) {
    if (value !== "" && value !== null && value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}
