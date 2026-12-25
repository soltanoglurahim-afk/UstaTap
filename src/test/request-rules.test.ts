import { readDraft, safeRedirect, saveDraft, clearDraft } from "@/lib/auth-data";
import {
  canSubmitReview,
  getPasswordStrength,
  isValidEmail,
  isValidPhone,
  validateDirectoryName,
  validateImage,
  validateMasterAnswer,
  validateMasterProfile,
  validateRequest,
  validateUserPassword,
} from "@/lib/request-rules";
import { currentStatus, responseStatus, type RequestForm } from "@/lib/usta-data";

const VALID_REQUEST: RequestForm = {
  areaId: 1,
  districtId: 2,
  description: "Kranın altından su sızır.",
  images: [],
  timing: "Bu həftə",
  phone: "+994501234567",
};
describe("Müraciət validasiyası", () => {
  it("boş formada bütün məcburi sahələri göstərir", () => {
    const errors = validateRequest({
      ...VALID_REQUEST,
      areaId: null,
      districtId: null,
      description: "",
      phone: "",
    });
    expect(Object.keys(errors).sort()).toEqual(["area", "description", "district", "phone"]);
  });

  it("10 simvolluq təsviri və düzgün formatlı telefonu qəbul edir", () => {
    expect(
      validateRequest({ ...VALID_REQUEST, description: "1234567890", phone: "+994501234567" }),
    ).toEqual({});
  });

  it("telefon +994 və ardınca 9 rəqəm olmalıdır", () => {
    expect(isValidPhone("+994 50 123 45 67")).toBe(true);
    expect(isValidPhone("050 123 45 67")).toBe(false);
    expect(isValidPhone("+994 50 123 45")).toBe(false);
  });
});

describe("Müraciət statusu", () => {
  const now = Date.parse("2026-12-25T12:00:00Z");

  it("vaxtı keçmiş açıq müraciəti bitmiş sayır", () => {
    expect(currentStatus("open", "2026-12-26T12:00:00Z", now)).toBe("open");
    expect(currentStatus("open", "2026-12-25T11:59:00Z", now)).toBe("expired");
    expect(currentStatus("selected", "2026-12-25T11:59:00Z", now)).toBe("selected");
  });

  it("ustanın cavabının vəziyyətini müraciətdən çıxarır", () => {
    expect(responseStatus("a", { status: "open", selectedResponseId: null })).toBe("pending");
    expect(responseStatus("a", { status: "selected", selectedResponseId: "a" })).toBe("selected");
    expect(responseStatus("a", { status: "selected", selectedResponseId: "b" })).toBe("other");
    expect(responseStatus("a", { status: "cancelled", selectedResponseId: "a" })).toBe("closed");
  });
});
describe("Rəy qaydası", () => {
  it("ulduz seçilməyənədək göndərməyə icazə vermir", () => {
    expect(canSubmitReview(0)).toBe(false);
    expect(canSubmitReview(1)).toBe(true);
    expect(canSubmitReview(5)).toBe(true);
    expect(canSubmitReview(6)).toBe(false);
  });
});

describe("Usta cavabı", () => {
  it("minimum qiymət maksimumdan böyük olanda xəta verir", () => {
    expect(validateMasterAnswer({ min: "60", max: "40" })).toBe(
      "Minimum qiymət maksimumdan böyük ola bilməz",
    );
    expect(validateMasterAnswer({ min: "40", max: "60" })).toBeNull();
  });

  it("boş qiymət aralığını qəbul etmir", () => {
    expect(validateMasterAnswer({ min: "", max: "60" })).toBe("Qiymət aralığını yazın");
  });
});

describe("Usta profili", () => {
  const general = { id: 5, name: "Ümumi təmir", kind: "general" as const };
  const specific = { id: 1, name: "Santexnika", kind: "specific" as const };
  const districts = [{ id: 1, name: "Yasamal" }];

  it("Ümumi təmir ilə ən azı bir konkret sahə və rayon tələb edir", () => {
    expect(validateMasterProfile([general], districts)).toBe(
      "Ümumi təmir üçün ən azı bir konkret sahə də seçin",
    );
    expect(validateMasterProfile([specific], [])).toBe("Ən azı bir xidmət rayonu seçin");
    expect(validateMasterProfile([general, specific], districts)).toBeNull();
  });
});

describe("Admin qaydaları", () => {
  it("boş və təkrarlanan sahə adını qəbul etmir", () => {
    expect(validateDirectoryName("  ", AREAS_FOR_TEST)).toBe("Adı yazın");
    expect(validateDirectoryName("santexnika", AREAS_FOR_TEST)).toBe("Bu ad artıq mövcuddur");
    expect(validateDirectoryName("Şkaf yığımı", AREAS_FOR_TEST)).toBeNull();
  });
});

describe("Hesab qaydaları", () => {
  it("şifrədə ən azı 8 simvol, hərf və rəqəm tələb edir", () => {
    expect(validateUserPassword("Sakin26")).not.toBeNull();
    expect(validateUserPassword("12345678")).not.toBeNull();
    expect(validateUserPassword("Sakin2026")).toBeNull();
    expect(validateUserPassword("Şifrə2026")).toBeNull();
  });

  it("şifrə gücünü zəif, orta və güclü ayırır", () => {
    expect(getPasswordStrength("Sakin2026")).toBe("weak");
    expect(getPasswordStrength("Sakin2026x")).toBe("medium");
    expect(getPasswordStrength("Sakin2026!xx")).toBe("strong");
  });
});

describe("E-poçt və şəkil", () => {
  it("e-poçtun formatını yoxlayır", () => {
    expect(isValidEmail("ad+test@example.com")).toBe(true);
    expect(isValidEmail("ad@example")).toBe(false);
  });

  it("yalnız 5 MB-a qədər şəkli qəbul edir", () => {
    expect(validateImage({ type: "image/png", size: 1000 })).toBeNull();
    expect(validateImage({ type: "application/pdf", size: 1000 })).not.toBeNull();
    expect(validateImage({ type: "image/png", size: 6 * 1024 * 1024 })).not.toBeNull();
  });
});

describe("Girişdən əvvəl yazılan müraciət", () => {
  it("saxlanılır və silinir", () => {
    saveDraft(VALID_REQUEST);
    expect(readDraft()).toEqual(VALID_REQUEST);
    clearDraft();
    expect(readDraft()).toBeNull();
  });
});

describe("Girişdən sonrakı ünvan", () => {
  it("yalnız bu saytın sakin səhifələrinə yönləndirir", () => {
    expect(safeRedirect("/muracietlerim?id=1")).toBe("/muracietlerim?id=1");
    expect(safeRedirect("https://example.com")).toBeNull();
    expect(safeRedirect("//example.com")).toBeNull();
    expect(safeRedirect("/admin")).toBeNull();
  });
});

const AREAS_FOR_TEST = ["Santexnika", "Elektrik"];
