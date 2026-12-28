/*
 * RoleHierarchy, a Vencord plugin
 * Copyright (c) 2026 LeonBoss15
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import type { Role } from "@vencord/discord-types";

import { getPermissionNames, hasAny, LEADERSHIP_PERMISSIONS, RISKY_PERMISSIONS, STAFF_PERMISSIONS } from "./permissions";

const enum Level {
    Leadership,
    Staff,
    Member
}

export interface RankedRole {
    role: Role;
    rank: number;
    warnings: string[];
}

export interface Section {
    title: string;
    roles: RankedRole[];
}

const SECTION_TITLES = ["Leadership", "Staff", "Members"];

export const isEveryone = (role: Role) => role.id === role.guildId;

export function sortRoles(roles: Role[]) {
    return [...roles].sort((a, b) => {
        if (isEveryone(a) || isEveryone(b)) return isEveryone(a) ? 1 : -1;
        // Discord ranks the older role higher if two share a position
        return b.position - a.position || (BigInt(a.id) < BigInt(b.id) ? -1 : 1);
    });
}

function getLevel({ permissions }: Role) {
    if (hasAny(permissions, LEADERSHIP_PERMISSIONS)) return Level.Leadership;
    if (hasAny(permissions, STAFF_PERMISSIONS)) return Level.Staff;
    return Level.Member;
}

// Splits the ranking into three consecutive blocks so that as few roles as possible end up in a block that doesn't match their permissions
function findSectionEnds(roles: Role[]) {
    const countMismatches = (level: Level) => {
        const totals = [0];
        for (const role of roles) {
            const mismatch = !role.managed && getLevel(role) !== level;
            totals.push(totals[totals.length - 1] + Number(mismatch));
        }
        return totals;
    };

    const leadership = countMismatches(Level.Leadership);
    const staff = countMismatches(Level.Staff);
    const member = countMismatches(Level.Member);
    const lastEnd = roles.length - 1;

    let best = { leadershipEnd: 0, staffEnd: 0, mismatches: Infinity };
    for (let leadershipEnd = 0; leadershipEnd <= lastEnd; leadershipEnd++) {
        for (let staffEnd = leadershipEnd; staffEnd <= lastEnd; staffEnd++) {
            const mismatches = leadership[leadershipEnd]
                + staff[staffEnd] - staff[leadershipEnd]
                + member[roles.length] - member[staffEnd];
            if (mismatches < best.mismatches) best = { leadershipEnd, staffEnd, mismatches };
        }
    }

    return best;
}

function getWarnings(role: Role, section: Level) {
    const canPingEveryone = hasAny(role.permissions, ["MENTION_EVERYONE"]);

    if (isEveryone(role)) {
        const risky = getPermissionNames(role.permissions, RISKY_PERMISSIONS);
        return [
            risky.length > 0 && `Every member of this server has: ${risky.join(", ")}.`,
            canPingEveryone && "Every member can ping the whole server."
        ].filter(warning => warning !== false);
    }

    if (role.managed) {
        return hasAny(role.permissions, ["ADMINISTRATOR"])
            ? ["This role belongs to an app and has full administrator access."]
            : [];
    }

    const level = getLevel(role);
    return [
        level === Level.Leadership && section !== Level.Leadership && "Has admin permissions despite its low rank.",
        level === Level.Staff && section === Level.Member && "Has moderation permissions despite its low rank.",
        level === Level.Member && canPingEveryone && "Can ping the whole server. Is that intended?"
    ].filter(warning => warning !== false);
}

export function buildSections(roles: Role[]): Section[] {
    const { leadershipEnd, staffEnd } = findSectionEnds(roles);

    const ranked = roles.map((role, index) => {
        const section = index < leadershipEnd ? Level.Leadership : index < staffEnd ? Level.Staff : Level.Member;
        return { section, role, rank: index + 1, warnings: getWarnings(role, section) };
    });

    return SECTION_TITLES
        .map((title, level) => ({ title, roles: ranked.filter(({ section }) => section === level) }))
        .filter(section => section.roles.length > 0);
}
