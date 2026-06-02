// src/views/org/superadmin/vms/tabs/versioning/versioning.types.ts

export type VmsVersionReleaseKind = "full" | "patch" | "hotfix";

export type VmsVersionAssetRole =
  | "full_installer"
  | "patch_installer"
  | "patch_zip"
  | "release_notes";

export type VmsVersionGridRow = {
  release_uuid: string;
  module_code: string;
  platform_code: string;
  version_code: string;
  version_no_major: number;
  version_no_minor: number;
  version_no_patch: number;
  version_no_build: number;

  release_title?: string | null;
  release_notes?: string | null;
  release_kind: VmsVersionReleaseKind;

  is_latest: boolean;
  is_mandatory: boolean;
  is_active: boolean;

  published_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;

  asset_count?: number | null;
};

export type VmsVersionAsset = {
  asset_uuid: string;
  release_uuid: string;
  asset_role: VmsVersionAssetRole;
  file_name: string;
  file_ext?: string | null;
  mime_type?: string | null;
  file_size_bytes?: number | null;
  checksum_sha256?: string | null;
  storage_provider?: string | null;
  storage_path?: string | null;
  download_url?: string | null;
  download_path?: string | null;
  from_version_code?: string | null;
  to_version_code?: string | null;
  is_primary: boolean;
  is_active: boolean;
  created_at?: string | null;
  updated_at?: string | null;
};

export type VmsVersionDetail = VmsVersionGridRow & {
  assets: VmsVersionAsset[];
};

export type VmsVersionCreateRequest = {
  module_code: string;
  platform_code: string;
  version_code: string;
  release_title?: string | null;
  release_notes?: string | null;
  release_kind: VmsVersionReleaseKind;
  is_latest?: boolean;
  is_mandatory?: boolean;
  is_active?: boolean;
  published_at?: string | null;
};

export type VmsVersionUploadAssetRequest = {
  asset_role: VmsVersionAssetRole;
  from_version_code?: string | null;
  to_version_code?: string | null;
  is_primary?: boolean;
  is_active?: boolean;
  mime_type?: string | null;
};

export type VmsVersionCheckResponse = {
  module_code: string;
  platform_code: string;
  current_version: string;
  latest_version: string | null;
  update_available: boolean;
  mandatory: boolean;
  release: null | {
    release_uuid: string;
    version_code: string;
    release_title?: string | null;
    release_notes?: string | null;
    release_kind: string;
    published_at?: string | null;
    is_latest: boolean;
    is_mandatory: boolean;
    full_installer?: {
      asset_uuid: string;
      file_name: string;
      file_size_bytes?: number | null;
      checksum_sha256?: string | null;
      download_path: string;
    } | null;
    patch_asset?: {
      asset_uuid: string;
      file_name: string;
      file_size_bytes?: number | null;
      checksum_sha256?: string | null;
      from_version_code?: string | null;
      to_version_code?: string | null;
      download_path: string;
    } | null;
    assets: Array<{
      asset_uuid: string;
      asset_role: string;
      file_name: string;
      file_size_bytes?: number | null;
      checksum_sha256?: string | null;
      from_version_code?: string | null;
      to_version_code?: string | null;
      is_primary: boolean;
      download_path: string;
    }>;
  };
};