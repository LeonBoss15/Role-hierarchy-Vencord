/*
 * RoleHierarchy, a Vencord plugin
 * Copyright (c) 2026 LeonBoss15
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { classNameFactory } from "@utils/css";
import { Logger } from "@utils/Logger";
import type { Guild, RenderModalProps, Role } from "@vencord/discord-types";
import { GuildMemberCountStore, GuildMemberStore, GuildRoleStore, Modal, openModal, PermissionsBits, PermissionStore, React, RestAPI, ScrollerThin, useEffect, useMemo, UserStore, useState, useStateFromStores } from "@webpack/common";

import { buildSections, isEveryone, RankedRole, sortRoles } from "./hierarchy";
import { CheckIcon, WarningIcon } from "./icons";
import { getNotablePermissions, getPermissionNames } from "./permissions";

const cl = classNameFactory("vc-rolehierarchy-");
const logger = new Logger("RoleHierarchy");

type MemberCounts = Record<string, number>;

const formatMembers = (count: number) => `${count.toLocaleString("en-US")} ${count === 1 ? "member" : "members"}`;

function useMemberCounts(guildId: string) {
    const [counts, setCounts] = useState<MemberCounts>({});

    useEffect(() => {
        let active = true;
        RestAPI.get({ url: `/guilds/${guildId}/roles/member-counts` })
            .then(({ body }) => active && setCounts(body))
            .catch(e => logger.warn("Role member counts are not available for this server", e));
        return () => { active = false; };
    }, [guildId]);

    // The endpoint leaves out @everyone, whose id is the guild id
    return { ...counts, [guildId]: GuildMemberCountStore.getMemberCount(guildId) } as Partial<MemberCounts>;
}

function RoleDot({ role }: { role: Role; }) {
    return <span className={cl("dot")} style={{ backgroundColor: role.colorString }} />;
}

interface RoleRowProps {
    entry: RankedRole;
    count?: number;
    selected: boolean;
    onSelect(): void;
}

function RoleRow({ entry: { role, warnings }, count, selected, onSelect }: RoleRowProps) {
    return (
        <button type="button" className={cl("role")} aria-pressed={selected} onClick={onSelect}>
            <RoleDot role={role} />
            <span className={cl("name")}>{role.name}</span>
            {role.managed && <span className={cl("tag")}>App</span>}
            {warnings.length > 0 && <WarningIcon className={cl("warning-icon")} />}
            {count != null && <span className={cl("count")}>{count.toLocaleString("en-US")}</span>}
        </button>
    );
}

interface RoleDetailsProps {
    entry: RankedRole;
    everyone: Role;
    total: number;
    count?: number;
}

function RoleDetails({ entry: { role, rank, warnings }, everyone, total, count }: RoleDetailsProps) {
    const permissions = isEveryone(role)
        ? getPermissionNames(role.permissions)
        : getNotablePermissions(role.permissions, everyone.permissions);

    return (
        <ScrollerThin className={cl("details")}>
            <div className={cl("title")}>
                <RoleDot role={role} />
                <span className={cl("name")}>{role.name}</span>
            </div>
            <div className={cl("muted")}>
                Rank {rank} of {total}{count != null && ` · ${formatMembers(count)}`}
            </div>

            {warnings.map(warning => (
                <div key={warning} className={cl("warning")}>
                    <WarningIcon className={cl("warning-icon")} />
                    <span>{warning}</span>
                </div>
            ))}

            <div className={cl("heading")}>{isEveryone(role) ? "Permissions" : "Permissions beyond @everyone"}</div>
            {permissions.length === 0 && <div className={cl("muted")}>None</div>}
            {permissions.map(permission => (
                <div key={permission} className={cl("permission")}>
                    <CheckIcon className={cl("check-icon")} />
                    <span>{permission}</span>
                </div>
            ))}
        </ScrollerThin>
    );
}

function OwnPosition({ children }: { children: string; }) {
    return <div className={cl("own-position")}>{children}</div>;
}

function HierarchyModal({ guild, modalProps }: { guild: Guild; modalProps: RenderModalProps; }) {
    const roles = useStateFromStores([GuildRoleStore], () => GuildRoleStore.getRolesSnapshot(guild.id), [guild.id]);
    const sortedRoles = useMemo(() => sortRoles(Object.values(roles)), [roles]);
    const sections = useMemo(() => buildSections(sortedRoles), [sortedRoles]);
    const counts = useMemberCounts(guild.id);

    const isOwner = guild.ownerId === UserStore.getCurrentUser().id;
    const ownRoleIds = GuildMemberStore.getSelfMember(guild.id)?.roles ?? [];
    const everyone = roles[guild.id];
    const highestRole = sortedRoles.find(role => ownRoleIds.includes(role.id)) ?? everyone;
    const canManageRoles = PermissionStore.can(PermissionsBits.MANAGE_ROLES, guild);

    const [selectedId, setSelectedId] = useState(highestRole.id);
    const [onlyWarnings, setOnlyWarnings] = useState(false);

    const entries = sections.flatMap(section => section.roles);
    const selected = entries.find(({ role }) => role.id === selectedId) ?? entries[0];
    const warningCount = entries.filter(({ warnings }) => warnings.length > 0).length;

    return (
        <Modal {...modalProps} size="lg" title="Role Hierarchy" subtitle={guild.name}>
            <div className={cl("content")}>
                <ScrollerThin className={cl("list")}>
                    {warningCount > 0 && (
                        <button
                            type="button"
                            className={cl("filter")}
                            aria-pressed={onlyWarnings}
                            onClick={() => setOnlyWarnings(!onlyWarnings)}
                        >
                            <WarningIcon className={cl("warning-icon")} />
                            {onlyWarnings ? "Show all roles" : `${warningCount} ${warningCount === 1 ? "role" : "roles"} to check`}
                        </button>
                    )}
                    {isOwner && !onlyWarnings && <OwnPosition>You own this server and can manage every role</OwnPosition>}

                    {sections.map(section => {
                        const visible = section.roles.filter(({ warnings }) => !onlyWarnings || warnings.length > 0);
                        if (visible.length === 0) return null;

                        return (
                            <React.Fragment key={section.title}>
                                <div className={cl("heading")}>{section.title}</div>
                                <div className={cl("rail")}>
                                    {visible.map(entry => (
                                        <React.Fragment key={entry.role.id}>
                                            <RoleRow
                                                entry={entry}
                                                count={counts[entry.role.id]}
                                                selected={entry === selected}
                                                onSelect={() => setSelectedId(entry.role.id)}
                                            />
                                            {!isOwner && !onlyWarnings && entry.role === highestRole && (
                                                <OwnPosition>
                                                    {canManageRoles ? "You can manage every role below" : "Your highest role"}
                                                </OwnPosition>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </React.Fragment>
                        );
                    })}
                </ScrollerThin>
                <RoleDetails entry={selected} everyone={everyone} total={sortedRoles.length} count={counts[selected.role.id]} />
            </div>
        </Modal>
    );
}

export function openHierarchyModal(guild: Guild) {
    openModal(modalProps => <HierarchyModal guild={guild} modalProps={modalProps} />);
}
