<div align="center">

# RoleHierarchy

**See who ranks where on a Discord server, and which roles have more power than they should.**

[![License](https://img.shields.io/github/license/LeonBoss15/Role-hierarchy-Vencord?color=5555ff)](LICENSE)
[![Vencord plugin](https://img.shields.io/badge/Vencord-plugin-ff7373)](https://vencord.dev)

<img src="assets/preview.png" alt="Role hierarchy of an example server with ranked roles, member counts and a warning about a low-ranked role with admin permissions" width="800">

</div>

## Features

- **Ranked overview:** all roles from top to bottom, grouped into leadership, staff and members
- **Your position:** a line marks your highest role and shows which roles you can manage
- **Warnings:** roles with risky permissions are highlighted, and one click shows only those
- **Role details:** rank, member count and every permission a role adds to `@everyone`

## Usage

Right click a server and choose **Role Hierarchy**. You can also find it in the menu behind the server name.

## Warnings

| Role | Reason |
| --- | --- |
| Low-ranked role | Has admin or moderation permissions, unlike the roles around it |
| Member role | Can ping the whole server |
| `@everyone` | Has moderation permissions or can ping the whole server |
| App role | Has full administrator access |

A warning is a hint to take a second look. The permissions may well be intended.

## Installation

> [!NOTE]
> Custom plugins need a Vencord build from source. If you have not built Vencord yet, follow the [official guide](https://docs.vencord.dev/installing/) first.

1. Clone the plugin from inside your Vencord folder:

   ```sh
   git clone https://github.com/LeonBoss15/Role-hierarchy-Vencord.git src/userplugins/roleHierarchy
   ```

2. Build and inject Vencord:

   ```sh
   pnpm build
   pnpm inject
   ```

3. Fully quit Discord, including the tray icon, and start it again.
4. Enable **RoleHierarchy** in **Settings → Vencord → Plugins**.

### Updating

```sh
git -C src/userplugins/roleHierarchy pull
pnpm build
```

Then fully restart Discord.

## Good to know

- Discord has no role groups. The plugin splits the ranking where the permissions of the roles change the most, so a group can differ from how your server sees it.
- Only server-wide permissions are shown. Channel overrides are not included.
- If Discord does not provide member counts for a server, they are left out.
- The plugin only reads data. It never changes roles and only talks to Discord.

## License

Licensed under [GPL-3.0-or-later](LICENSE). Not affiliated with Discord.
