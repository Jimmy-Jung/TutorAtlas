// JunyoungJung · 2026-12-15
plugins {
    id("com.android.application") version "8.11.1"
    id("org.jetbrains.kotlin.android") version "2.2.20"
}

providers.gradleProperty("outputDir").orNull?.let { layout.buildDirectory.set(file(it)) }

android {
    namespace = "org.tutoratlas.lesson"
    compileSdk = 36
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    defaultConfig {
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
    }
    flavorDimensions += "exercise"
    productFlavors {
        create("starter") { dimension = "exercise"; applicationIdSuffix = ".starter" }
        create("solution") { dimension = "exercise" }
    }
}

dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    testImplementation("org.json:json:20260814")
    testImplementation("junit:junit:4.13.2")
}
kotlin.compilerOptions.jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17)

// 서버 주소가 지정되면 저장된 테스트 결과를 재사용하지 않는다.
tasks.withType<Test>().configureEach {
    outputs.upToDateWhen { System.getenv("V4_URL") == null }
    inputs.property("v4", System.getenv("V4_URL").orEmpty())
}
