// SubjectGrade.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// 1. กำหนด Schema ด้วย Zod สำหรับ Validation
const gradeValues = ["A", "B+", "B", "C+", "C", "D+", "D", "F", "W"] as const;

const SubjectSchema = z.object({
  subjectName: z.string().trim().min(1, "กรุณากรอกชื่อวิชา"),
  grade: z.enum(gradeValues, { message: "กรุณาเลือกเกรด" }),
});

// 2. สร้าง Type จาก Schema
type Subject = z.infer<typeof SubjectSchema>;

export default function SubjectGrade() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [gpa, setGpa] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Subject>({
    resolver: zodResolver(SubjectSchema),
    defaultValues: { subjectName: "", grade: "A" },
  });

  // 3. ฟังก์ชันเพิ่มรายวิชา
  const addSubject = (data: Subject) => {
    setSubjects((prev) => [...prev, data]);
    setGpa(null); // รีเซ็ตค่า GPA เมื่อมีการเพิ่มวิชาใหม่
    reset(); // เคลียร์ฟอร์ม
  };

  // 4. ฟังก์ชันลบรายวิชา
  const deleteSubject = (indexToDelete: number) => {
    setSubjects((prev) => prev.filter((_, index) => index !== indexToDelete));
    setGpa(null); // รีเซ็ตค่า GPA เมื่อมีการลบวิชา
  };

  // 5. ฟังก์ชันคำนวณ GPA
  const calculateGPA = () => {
    const gradePoints: { [key: string]: number } = {
      A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0.0,
    };

    const subjectsForCalc = subjects.filter((s) => s.grade !== "W");
    if (subjectsForCalc.length === 0) {
      setGpa(0);
      return;
    }

    const totalPoints = subjectsForCalc.reduce(
      (acc, subject) => acc + gradePoints[subject.grade],
      0
    );

    const calculatedGpa = totalPoints / subjectsForCalc.length;
    setGpa(parseFloat(calculatedGpa.toFixed(2))); // แสดงผลทศนิยม 2 ตำแหน่ง
  };

  return (
    <div style={{ fontFamily: "sans-serif", maxWidth: "600px", margin: "auto" }}>
      <h1>ระบบบันทึกเกรด</h1>

      <form onSubmit={handleSubmit(addSubject)} noValidate style={{ marginBottom: "20px" }}>
        {/* Input: รายชื่อวิชา */}
        <input
          placeholder="รายชื่อวิชา"
          {...register("subjectName")}
          style={{ marginRight: "10px", padding: "8px" }}
        />
        {errors.subjectName && <div style={{ color: "red" }}>{errors.subjectName.message}</div>}

        {/* Input: เกรด */}
        <select {...register("grade")} style={{ marginRight: "10px", padding: "8px" }}>
          {gradeValues.map((g) => (<option key={g} value={g}>{g}</option>))}
        </select>
        {errors.grade && <div style={{ color: "red" }}>{errors.grade.message}</div>}

        <button type="submit">เพิ่มรายวิชา</button>
      </form>

      {/* แสดงรายการวิชาทั้งหมด */}
      <h2>รายวิชาทั้งหมด</h2>
      <ul style={{ listStyle: "none", padding: 0 }}>
        {subjects.map((s, index) => (
          <li
            key={index}
            style={{
              marginBottom: "10px",
              padding: "10px",
              border: "1px solid #ccc",
              // กรณีเกรดเป็น F ให้แสดงเป็นตัวอักษรสีแดง
              color: s.grade === "F" ? "red" : "inherit",
              fontWeight: s.grade === "F" ? "bold" : "normal",
            }}
          >
            {s.subjectName} | เกรด: {s.grade}
            <button
              onClick={() => deleteSubject(index)}
              style={{ marginLeft: "15px", color: "red", cursor: "pointer" }}
            >
              ลบ
            </button>
          </li>
        ))}
      </ul>

      {/* ปุ่มคำนวณและแสดงผล GPA */}
      <button onClick={calculateGPA} disabled={subjects.length === 0}>
        คำนวณ GPA
      </button>
      {gpa !== null && (
        <h2 style={{ marginTop: "20px" }}>
          เกรดเฉลี่ย (GPA): {gpa}
        </h2>
      )}
    </div>
  );
}