import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import * as xlsx from 'xlsx';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('students.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id TEXT NOT NULL,
    name TEXT NOT NULL,
    birthdate TEXT,
    phone TEXT NOT NULL,
    guardian_phone TEXT,
    address TEXT,
    commute TEXT,
    family_info TEXT,
    special_info TEXT,
    univ_1 TEXT, univ_2 TEXT, univ_3 TEXT,
    major_1 TEXT, major_2 TEXT, major_3 TEXT,
    career_1 TEXT, career_2 TEXT, career_3 TEXT,
    parent_univ TEXT, parent_major TEXT, parent_career TEXT,
    friend_1 TEXT, friend_2 TEXT, friend_3 TEXT,
    club_activities TEXT,
    goal_1 TEXT, goal_2 TEXT, goal_3 TEXT,
    counseling_request TEXT,
    message_to_teacher TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000; // 수정

  app.use(express.json());

  // API Routes
  app.post('/api/submit', (req, res) => {
    try {
      const data = req.body;
      
      // Validation
      if (!data.student_id || !data.name || !data.phone) {
        return res.status(400).json({ error: '학번, 이름, 휴대전화 번호는 필수입니다.' });
      }

      if (!/^\d+$/.test(data.student_id)) {
        return res.status(400).json({ error: '학번은 숫자만 입력해주세요.' });
      }

      const phoneRegex = /^\d{3}-\d{3,4}-\d{4}$/;
      if (!phoneRegex.test(data.phone)) {
        return res.status(400).json({ error: '본인 휴대전화 번호는 000-0000-0000 형식으로 입력해주세요.' });
      }

      if (data.guardian_phone && !phoneRegex.test(data.guardian_phone)) {
        return res.status(400).json({ error: '보호자 휴대전화 번호는 000-0000-0000 형식으로 입력해주세요.' });
      }

      if (data.message_to_teacher && data.message_to_teacher.length < 10) {
        return res.status(400).json({ error: '건의 사항 및 하고 싶은 이야기는 최소 10자 이상 작성해주세요.' });
      }

      const stmt = db.prepare(`
        INSERT INTO students (
          student_id, name, birthdate, phone, guardian_phone, address, commute, family_info,
          special_info, univ_1, univ_2, univ_3, major_1, major_2, major_3, career_1, career_2, career_3,
          parent_univ, parent_major, parent_career, friend_1, friend_2, friend_3, club_activities,
          goal_1, goal_2, goal_3, counseling_request, message_to_teacher
        ) VALUES (
          @student_id, @name, @birthdate, @phone, @guardian_phone, @address, @commute, @family_info,
          @special_info, @univ_1, @univ_2, @univ_3, @major_1, @major_2, @major_3, @career_1, @career_2, @career_3,
          @parent_univ, @parent_major, @parent_career, @friend_1, @friend_2, @friend_3, @club_activities,
          @goal_1, @goal_2, @goal_3, @counseling_request, @message_to_teacher
        )
      `);

      stmt.run(data);
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
  });

  const TEACHER_PASSWORD = process.env.TEACHER_PASSWORD || 'teacher1234';

  app.post('/api/login', (req, res) => {
    const { password } = req.body;
    if (password === TEACHER_PASSWORD) {
      res.json({ success: true, token: 'teacher-auth-token' });
    } else {
      res.status(401).json({ error: '비밀번호가 일치하지 않습니다.' });
    }
  });

  // Middleware to check token
  const checkAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.headers.authorization;
    if (token === 'Bearer teacher-auth-token') {
      next();
    } else {
      res.status(401).json({ error: '인증되지 않은 접근입니다.' });
    }
  };

  app.get('/api/students', checkAuth, (req, res) => {
    try {
      const students = db.prepare('SELECT * FROM students ORDER BY student_id ASC').all();
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
  });

  app.get('/api/export', checkAuth, (req, res) => {
    try {
      const students = db.prepare('SELECT * FROM students ORDER BY student_id ASC').all() as any[];
      
      const wb = xlsx.utils.book_new();
      
      // Create a summary sheet
      const summaryData = students.map(s => ({
        '학번': s.student_id,
        '이름': s.name,
        '연락처': s.phone,
        '제출일시': s.created_at
      }));
      const summaryWs = xlsx.utils.json_to_sheet(summaryData);
      xlsx.utils.book_append_sheet(wb, summaryWs, '전체 목록');

      // Create individual sheets per student
      students.forEach(s => {
        const studentData = [
          ['항목', '내용'],
          ['학번', s.student_id],
          ['이름', s.name],
          ['생년월일', s.birthdate],
          ['본인 휴대전화 번호', s.phone],
          ['보호자 휴대전화 번호(1)', s.guardian_phone],
          ['집 주소(도로명)', s.address],
          ['통학 방법 및 소요시간', s.commute],
          ['가족사항', s.family_info],
          ['경제 형편 및 특이사항', s.special_info],
          ['희망 대학 1순위', s.univ_1],
          ['희망 대학 2순위', s.univ_2],
          ['희망 대학 3순위', s.univ_3],
          ['희망 전공 1순위', s.major_1],
          ['희망 전공 2순위', s.major_2],
          ['희망 전공 3순위', s.major_3],
          ['희망 진로 1순위', s.career_1],
          ['희망 진로 2순위', s.career_2],
          ['희망 진로 3순위', s.career_3],
          ['부모님이 원하는 대학', s.parent_univ],
          ['부모님이 원하는 전공', s.parent_major],
          ['부모님이 원하는 진로', s.parent_career],
          ['가장 친한 친구 1', s.friend_1],
          ['가장 친한 친구 2', s.friend_2],
          ['가장 친한 친구 3', s.friend_3],
          ['교내 활동 상황', s.club_activities],
          ['나의 목표 1순위', s.goal_1],
          ['나의 목표 2순위', s.goal_2],
          ['나의 목표 3순위', s.goal_3],
          ['대학 진학 상담 희망 내용', s.counseling_request],
          ['건의 사항 및 하고 싶은 이야기', s.message_to_teacher],
          ['제출일시', s.created_at]
        ];
        
        const ws = xlsx.utils.aoa_to_sheet(studentData);
        // Sheet name must be <= 31 chars
        let sheetName = `${s.student_id}_${s.name}`.substring(0, 31);
        xlsx.utils.book_append_sheet(wb, ws, sheetName);
      });

      const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });
      
      res.setHeader('Content-Disposition', 'attachment; filename="students_data.xlsx"');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.send(buffer);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: '엑셀 파일 생성 중 오류가 발생했습니다.' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
