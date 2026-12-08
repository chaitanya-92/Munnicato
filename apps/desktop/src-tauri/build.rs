fn main() {
    println!("cargo:rerun-if-changed=native/media_permissions.m");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("macos") {
        use std::{env, path::PathBuf, process::Command};
        let out = PathBuf::from(env::var_os("OUT_DIR").expect("OUT_DIR"));
        let arch = match env::var("CARGO_CFG_TARGET_ARCH").as_deref() {
            Ok("aarch64") => "arm64",
            Ok("x86_64") => "x86_64",
            _ => panic!("Unsupported macOS architecture"),
        };
        let object = out.join("media_permissions.o");
        let library = out.join("libmunnicato_media_permissions.a");
        let status = Command::new("xcrun").args(["--sdk","macosx","clang","-arch",arch,"-mmacosx-version-min=10.15","-fobjc-arc","-fblocks","-c","native/media_permissions.m","-o"]).arg(&object).status().expect("Compile native media permission bridge");
        assert!(status.success(), "Native media permission bridge compilation failed");
        let status = Command::new("xcrun").args(["--sdk","macosx","libtool","-static","-o"]).arg(&library).arg(&object).status().expect("Archive native media permission bridge");
        assert!(status.success(), "Native media permission bridge archive failed");
        println!("cargo:rustc-link-search=native={}",out.display());
        println!("cargo:rustc-link-lib=static=munnicato_media_permissions");
        println!("cargo:rustc-link-lib=framework=AVFoundation");
        println!("cargo:rustc-link-lib=framework=Foundation");
    }
    tauri_build::build();
}
