import type { OrganizationUsersPage } from "../../../shared/api/organization-api";

type OrganizationUsersTabProps = {
  users: OrganizationUsersPage | undefined;
  isLoading: boolean;
};

export function OrganizationUsersTab({ users, isLoading }: OrganizationUsersTabProps) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-text-primary">
          Usuários da organização
        </h2>
        <p className="text-sm text-text-secondary">Total: {users?.total ?? 0}</p>
      </div>

      {isLoading && !users ? (
        <p className="text-sm text-text-muted">Carregando usuários...</p>
      ) : users && users.items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border text-sm">
            <thead>
              <tr className="text-left text-text-secondary">
                <th className="px-3 py-2 font-medium">Nome</th>
                <th className="px-3 py-2 font-medium">E-mail</th>
                <th className="px-3 py-2 font-medium">Papel</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Telefone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.items.map((user) => (
                <tr key={user._id} className="hover:bg-primary-light/20">
                  <td className="px-3 py-2 text-text-primary">
                    {user.firstName} {user.lastName}
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{user.email}</td>
                  <td className="px-3 py-2 capitalize text-text-primary">{user.role}</td>
                  <td className="px-3 py-2 capitalize text-text-primary">
                    {user.accountStatus}
                  </td>
                  <td className="px-3 py-2 text-text-secondary">{user.phoneNumber}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-text-muted">
          Nenhum usuário encontrado para esta organização.
        </p>
      )}
    </div>
  );
}
