import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { MainLayout } from "@/components/Layout/MainLayout";
import { userService } from "@/api/services/user.service";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { ArrowLeft, Loader2 } from "lucide-react";
import { UserRole } from "@/types";
import { USER_ROLE_LABELS } from "@/lib/constants";

const createUserSchema = z.object({
  username: z.string().min(1, "Usuário é obrigatório"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  roles: z.array(z.nativeEnum(UserRole)).min(1, "Selecione pelo menos uma função"),
});

const editUserSchema = z.object({
  username: z.string().min(1, "Usuário é obrigatório").optional(),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres").optional().or(z.literal("")),
  roles: z.array(z.nativeEnum(UserRole)).min(1, "Selecione pelo menos uma função").optional(),
});

type CreateFormData = z.infer<typeof createUserSchema>;
type EditFormData = z.infer<typeof editUserSchema>;

interface UserFormProps {
  userId?: number;
}

export default function UserForm({ userId }: UserFormProps) {
  const [, setLocation] = useLocation();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!userId);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
    reset,
  } = useForm<CreateFormData | EditFormData>({
    resolver: zodResolver(userId ? editUserSchema : createUserSchema),
    defaultValues: { roles: [] },
  });

  useEffect(() => {
    if (userId) {
      userService
        .getById(userId)
        .then((res) => {
          const data = res.data;
          reset({
            username: (data as any).username || "",
            roles: (data as any).roles || [],
            password: "",
          });
        })
        .catch((error) => {
          const message = error.response?.data?.message || "Erro ao carregar utilizador";
          toast.error(message);
          setLocation("/users");
        })
        .finally(() => {
          setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
  }, [userId, reset, setLocation]);

  const onSubmit = async (data: CreateFormData | EditFormData) => {
    if (!isDirty && userId) {
      toast.info("Nenhuma alteração foi feita");
      return;
    }

    setLoading(true);
    try {
      const payload = { ...data };
      if (userId && !payload.password) {
        delete (payload as any).password;
      }

      if (userId) {
        await userService.update(userId, payload as any);
        toast.success("Utilizador atualizado com sucesso!");
      } else {
        await userService.create(payload as any);
        toast.success("Utilizador criado com sucesso!");
      }
      setLocation("/users");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Erro ao salvar utilizador");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      if (window.confirm("Tem alterações não salvas. Tem a certeza que deseja sair?")) {
        setLocation("/users");
      }
    } else {
      setLocation("/users");
    }
  };

  if (initialLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>

          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            {userId ? "Editar Utilizador" : "Novo Utilizador"}
          </h1>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Usuário</label>
                <input
                  {...register("username")}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: joao.silva"
                />
                {errors.username && <p className="text-red-600 text-sm mt-1">{errors.username.message}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Funções <span className="text-red-500">*</span>
                </label>
                <Controller
                  name="roles"
                  control={control}
                  render={({ field }) => (
                    <div className="flex flex-wrap gap-4">
                      {Object.values(UserRole).map((role) => {
                        const currentRoles: UserRole[] = (field.value as UserRole[]) || [];
                        const isChecked = currentRoles.includes(role);
                        return (
                          <label key={role} className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  field.onChange([...currentRoles, role]);
                                } else {
                                  field.onChange(currentRoles.filter((r) => r !== role));
                                }
                              }}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">{USER_ROLE_LABELS[role]}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                />
                {errors.roles && (
                  <p className="text-red-600 text-sm mt-1">{errors.roles.message}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Senha</label>
                <input
                  {...register("password")}
                  type="password"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={userId ? "Deixe em branco para manter a senha" : "Ex: senha123"}
                />
                {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-6">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loading ? "Salvando..." : "Salvar"}
              </Button>
              <Button
                type="button"
                onClick={handleCancel}
                variant="outline"
                className="flex-1"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}