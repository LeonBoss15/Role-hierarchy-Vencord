/*
 * RoleHierarchy, a Vencord plugin
 * Copyright (c) 2026 LeonBoss15
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { findGroupChildrenByChildId, NavContextMenuPatchCallback } from "@api/ContextMenu";
import definePlugin from "@utils/types";
import type { Guild } from "@vencord/discord-types";
import { Menu } from "@webpack/common";

import { openHierarchyModal } from "./HierarchyModal";
import { HierarchyIcon } from "./icons";

const makeGuildMenuPatch = (showIcon: boolean): NavContextMenuPatchCallback => (children, { guild }: { guild?: Guild; }) => {
    if (!guild) return;

    findGroupChildrenByChildId("privacy", children)?.push(
        <Menu.MenuItem
            id="vc-role-hierarchy"
            label="Role Hierarchy"
            leadingAccessory={showIcon ? { type: "icon", icon: HierarchyIcon } : undefined}
            action={() => openHierarchyModal(guild)}
        />
    );
};

export default definePlugin({
    name: "RoleHierarchy",
    description: "Shows the roles of a server as a ranked overview with your own position and warnings about risky permissions. Right click a server to open it.",
    tags: ["Servers", "Roles", "Utility"],
    authors: [{ name: "LeonBoss15", id: 0n }],

    contextMenus: {
        "guild-context": makeGuildMenuPatch(false),
        "guild-header-popout": makeGuildMenuPatch(true)
    }
});
