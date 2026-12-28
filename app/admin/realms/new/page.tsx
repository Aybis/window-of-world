import NewRealmForm from "../../components/NewRealmForm";
import Shell from "../../components/Shell";
import { getServerClient, requireAdminPage } from "../../lib/session";

export const dynamic = "force-dynamic";

export default async function NewRealmPage() {
  await requireAdminPage();
  const client = await getServerClient();
  const { data, error } = await client.from("realms").select("group_name, sort_order").order("sort_order");
  if (error) throw new Error(error.message);
  const last = data.at(-1);

  return (
    <Shell>
      <div className="adm-head">
        <div>
          <h1>Kategori baru</h1>
          <p>Setelah dibuat, isi dengan specimen.</p>
        </div>
      </div>
      <NewRealmForm
        groups={[...new Set(data.map((realm) => realm.group_name))]}
        sortOrder={last ? last.sort_order + 1 : 0}
      />
    </Shell>
  );
}
