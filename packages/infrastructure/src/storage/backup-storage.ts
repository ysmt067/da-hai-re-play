export interface BackupStorageConfig {
  readonly bucket: string;
}

/** Placeholder: stores pg_dump backups in Cloud Storage. */
export class BackupStorage {
  constructor(private readonly config: BackupStorageConfig) {}

  async put(_name: string, _data: Uint8Array): Promise<void> {
    void this.config;
    throw new Error("BackupStorage.put: not implemented yet");
  }
}
