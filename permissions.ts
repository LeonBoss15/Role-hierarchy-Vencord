/*
 * RoleHierarchy, a Vencord plugin
 * Copyright (c) 2026 LeonBoss15
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { PermissionsBits as PermissionsBitsType } from "@vencord/discord-types";
import { PermissionsBits } from "@webpack/common";

type Permission = keyof PermissionsBitsType;

export const LEADERSHIP_PERMISSIONS: Permission[] = ["ADMINISTRATOR", "MANAGE_GUILD"];

export const STAFF_PERMISSIONS: Permission[] = [
    "MANAGE_ROLES", "MANAGE_CHANNELS", "BAN_MEMBERS", "KICK_MEMBERS", "MODERATE_MEMBERS", "MANAGE_MESSAGES", "MANAGE_THREADS",
    "MANAGE_NICKNAMES", "VIEW_AUDIT_LOG", "MUTE_MEMBERS", "DEAFEN_MEMBERS", "MOVE_MEMBERS"
];

export const RISKY_PERMISSIONS: Permission[] = [...LEADERSHIP_PERMISSIONS, ...STAFF_PERMISSIONS, "MANAGE_WEBHOOKS"];

const PERMISSION_NAMES: Partial<Record<Permission, string>> = {
    MANAGE_GUILD: "Manage server",
    MANAGE_GUILD_EXPRESSIONS: "Manage expressions",
    MENTION_EVERYONE: "Mention @everyone, @here and all roles",
    MODERATE_MEMBERS: "Time out members",
    USE_VAD: "Use voice activity",
    VIEW_GUILD_ANALYTICS: "View server insights"
};

function getPermissionName(permission: Permission) {
    const words = permission.toLowerCase().replaceAll("_", " ");
    return PERMISSION_NAMES[permission] ?? words[0].toUpperCase() + words.slice(1);
}

export function hasAny(permissions: bigint, wanted: Permission[]) {
    return wanted.some(permission => (permissions & PermissionsBits[permission]) !== 0n);
}

export function getPermissionNames(permissions: bigint, wanted = Object.keys(PermissionsBits) as Permission[]) {
    return wanted
        .filter(permission => hasAny(permissions, [permission]))
        .map(getPermissionName);
}

export function getNotablePermissions(permissions: bigint, basePermissions: bigint) {
    if (hasAny(permissions, ["ADMINISTRATOR"])) return [getPermissionName("ADMINISTRATOR")];

    const added = permissions & ~basePermissions;
    const risky = getPermissionNames(added, RISKY_PERMISSIONS);
    return [...new Set([...risky, ...getPermissionNames(added)])];
}
