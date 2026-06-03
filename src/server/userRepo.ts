export interface UserRecord {
  id: string;
  username: string;
  passwordHash: string;
}

export interface UserRepo {
  findByUsername(username: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  create(username: string, passwordHash: string): Promise<UserRecord>;
}

/** In-memory UserRepo for tests / zero-dependency fallback. */
export function createMemoryUserRepo(): UserRepo {
  const byId = new Map<string, UserRecord>();
  let seq = 0;
  return {
    findByUsername: (username) => Promise.resolve([...byId.values()].find((u) => u.username === username) ?? null),
    findById: (id) => Promise.resolve(byId.get(id) ?? null),
    create: (username, passwordHash) => {
      const user: UserRecord = { id: 'u' + ++seq, username, passwordHash };
      byId.set(user.id, user);
      return Promise.resolve(user);
    },
  };
}
