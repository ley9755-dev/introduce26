import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';

export default function StudentForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    student_id: '',
    name: '',
    birthdate: '',
    phone: '',
    guardian_phone: '',
    address: '',
    commute: '',
    family_info: '',
    special_info: '',
    univ_1: '', univ_2: '', univ_3: '',
    major_1: '', major_2: '', major_3: '',
    career_1: '', career_2: '', career_3: '',
    parent_univ: '', parent_major: '', parent_career: '',
    friend_1: '', friend_2: '', friend_3: '',
    club_activities: '',
    goal_1: '', goal_2: '', goal_3: '',
    counseling_request: '',
    message_to_teacher: ''
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.student_id || !formData.name || !formData.phone) {
      setError('학번, 이름, 본인 휴대전화 번호는 필수 입력 항목입니다.');
      return;
    }

    if (!/^\d+$/.test(formData.student_id)) {
      setError('학번은 숫자만 입력해주세요.');
      return;
    }

    const phoneRegex = /^\d{3}-\d{3,4}-\d{4}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('본인 휴대전화 번호는 000-0000-0000 형식으로 입력해주세요.');
      return;
    }

    if (formData.guardian_phone && !phoneRegex.test(formData.guardian_phone)) {
      setError('보호자 휴대전화 번호는 000-0000-0000 형식으로 입력해주세요.');
      return;
    }

    if (formData.message_to_teacher.length > 0 && formData.message_to_teacher.length < 10) {
      setError('건의 사항 및 하고 싶은 이야기는 최소 10자 이상 작성해주세요.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setIsSuccess(true);
      } else {
        const data = await response.json();
        setError(data.error || '제출 중 오류가 발생했습니다.');
      }
    } catch (err) {
      setError('서버와 통신할 수 없습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm max-w-md w-full text-center">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Send size={32} />
          </div>
          <h2 className="text-2xl font-semibold text-stone-800 mb-2">제출 완료</h2>
          <p className="text-stone-600">
            기초조사자료가 성공적으로 제출되었습니다. 감사합니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-sky-100 px-8 py-10 text-stone-800 text-center border-b border-sky-200">
          <h1 className="text-3xl font-semibold mb-3 text-sky-900">선생님께 들려드리는 나의 이야기</h1>
          <p className="text-sky-800/80 text-sm max-w-xl mx-auto leading-relaxed">
            **이 자기 소개서는 담임선생님 상담 목적으로만 사용합니다.<br />
            항목 중 적고 싶지 않은 항목이 있다면 "대면 상담시 상담 희망"으로 작성하면 됩니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-10">
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium">
              {error}
            </div>
          )}

          {/* 인적사항 */}
          <section>
            <h2 className="text-xl font-semibold text-stone-800 border-b border-stone-200 pb-2 mb-6">인적사항</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">학번 <span className="text-red-500">*</span></label>
                <input type="text" name="student_id" value={formData.student_id} onChange={handleChange} required className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" placeholder="예: 10101" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">이름 <span className="text-red-500">*</span></label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">생년월일</label>
                <input type="text" name="birthdate" value={formData.birthdate} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" placeholder="예: 2008.01.01" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">본인 휴대전화 번호 <span className="text-red-500">*</span></label>
                <input type="text" name="phone" value={formData.phone} onChange={handleChange} required className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" placeholder="예: 010-1234-5678" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">보호자 휴대전화 번호(1)</label>
                <input type="text" name="guardian_phone" value={formData.guardian_phone} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-stone-700 mb-1">집 주소(도로명)</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">통학 방법 및 소요시간</label>
                <input type="text" name="commute" value={formData.commute} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" placeholder="예: 버스, 30분" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-stone-700 mb-1">가족사항: 형제 관계/성명/나이/연락처(선택)</label>
                <input type="text" name="family_info" value={formData.family_info} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
            </div>
          </section>

          {/* 경제 형편 및 특이사항 */}
          <section>
            <h2 className="text-xl font-semibold text-stone-800 border-b border-stone-200 pb-2 mb-6">경제 형편 및 특이사항</h2>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">학비지원이나 장학급 지급 희망, 가족 관계에서 비밀보장이 필요한 사항, 질병이 있을 경우</label>
              <textarea name="special_info" value={formData.special_info} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all resize-none"></textarea>
            </div>
          </section>

          {/* 진로 및 진학 사항 */}
          <section>
            <h2 className="text-xl font-semibold text-stone-800 border-b border-stone-200 pb-2 mb-6">진로 및 진학 사항</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3 font-medium text-stone-700">내가 진학 희망하는 대학</div>
                <input type="text" name="univ_1" value={formData.univ_1} onChange={handleChange} placeholder="1순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="univ_2" value={formData.univ_2} onChange={handleChange} placeholder="2순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="univ_3" value={formData.univ_3} onChange={handleChange} placeholder="3순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3 font-medium text-stone-700">내가 희망하는 전공</div>
                <input type="text" name="major_1" value={formData.major_1} onChange={handleChange} placeholder="1순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="major_2" value={formData.major_2} onChange={handleChange} placeholder="2순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="major_3" value={formData.major_3} onChange={handleChange} placeholder="3순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3 font-medium text-stone-700">졸업 후 진로 희망 분야</div>
                <input type="text" name="career_1" value={formData.career_1} onChange={handleChange} placeholder="1순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="career_2" value={formData.career_2} onChange={handleChange} placeholder="2순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="career_3" value={formData.career_3} onChange={handleChange} placeholder="3순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-stone-100">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">부모님이 원하는 대학</label>
                  <input type="text" name="parent_univ" value={formData.parent_univ} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">부모님이 원하는 전공</label>
                  <input type="text" name="parent_major" value={formData.parent_major} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">부모님이 원하는 진로</label>
                  <input type="text" name="parent_career" value={formData.parent_career} onChange={handleChange} className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                </div>
              </div>
            </div>
          </section>

          {/* 교우 관계 및 학교 생활 */}
          <section>
            <h2 className="text-xl font-semibold text-stone-800 border-b border-stone-200 pb-2 mb-6">교우 관계 및 학교 생활</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">가장 친한 친구 1</label>
                <input type="text" name="friend_1" value={formData.friend_1} onChange={handleChange} placeholder="이름 / 학교_학년_반 / 연락처" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">가장 친한 친구 2</label>
                <input type="text" name="friend_2" value={formData.friend_2} onChange={handleChange} placeholder="이름 / 학교_학년_반 / 연락처" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">가장 친한 친구 3</label>
                <input type="text" name="friend_3" value={formData.friend_3} onChange={handleChange} placeholder="이름 / 학교_학년_반 / 연락처" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div className="pt-2">
                <label className="block text-sm font-medium text-stone-700 mb-2">1, 2학년 때 동아리 등 교내 활동 상황(주요 활동 중심)</label>
                <textarea name="club_activities" value={formData.club_activities} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all resize-none"></textarea>
              </div>
            </div>
          </section>

          {/* 26년의 목표 */}
          <section>
            <h2 className="text-xl font-semibold text-stone-800 border-b border-stone-200 pb-2 mb-6">26년의 목표</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-3 font-medium text-stone-700">나의 목표</div>
                <input type="text" name="goal_1" value={formData.goal_1} onChange={handleChange} placeholder="1순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="goal_2" value={formData.goal_2} onChange={handleChange} placeholder="2순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
                <input type="text" name="goal_3" value={formData.goal_3} onChange={handleChange} placeholder="3순위" className="w-full px-4 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">대학 진학과 관련되어 상담 희망하는 내용을 구체적으로 작성</label>
                <textarea name="counseling_request" value={formData.counseling_request} onChange={handleChange} rows={4} className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all resize-none"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">건의 사항 및 담임선생님에게 하고 싶은 이야기(개인적, 사적인 이야기 포함) <span className="text-stone-500 font-normal text-xs ml-2">(최소 10자 이상)</span></label>
                <textarea name="message_to_teacher" value={formData.message_to_teacher} onChange={handleChange} rows={5} placeholder="선생님께 하고 싶은 이야기를 10자 이상 자유롭게 적어주세요." className="w-full px-4 py-3 border border-stone-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 outline-none transition-all resize-none"></textarea>
                <div className="text-right mt-1 text-xs text-stone-500">
                  현재 글자 수: {formData.message_to_teacher.length}자
                </div>
              </div>
            </div>
          </section>

          <div className="pt-6">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-stone-800 text-white font-medium py-4 rounded-xl hover:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-stone-800 transition-all disabled:opacity-70 flex items-center justify-center"
            >
              {isSubmitting ? '제출 중...' : '제출하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
