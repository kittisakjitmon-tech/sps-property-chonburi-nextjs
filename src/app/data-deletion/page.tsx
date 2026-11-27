import type { Metadata } from 'next';
import LegalPage, { LegalLanguage, LegalSection } from '@/components/LegalPage';
import { CONTACT } from '@/constants/contact';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Data Deletion | การขอลบข้อมูลส่วนบุคคล',
  description: `ขั้นตอนขอลบข้อมูลของคุณออกจากระบบของ ${SITE_NAME} รวมถึงข้อมูลจากการสนทนาผ่าน Facebook Messenger`,
  alternates: { canonical: '/data-deletion' },
};

export default function DataDeletionPage() {
  return (
    <LegalPage
      title="การขอลบข้อมูลส่วนบุคคล"
      updatedAt="27 พฤศจิกายน 2569"
      titleEn="User Data Deletion"
      updatedAtEn="27 November 2026"
    >
      <DeletionEnglish />
      <LegalLanguage id="th" lang="th">
      <p>
        คุณสามารถขอให้ {SITE_NAME} ลบข้อมูลของคุณได้ตลอดเวลา
        รวมถึงข้อมูลที่เราได้รับจากการสนทนากับเพจ Facebook ของเราผ่าน Messenger
      </p>

      <LegalSection heading="ข้อมูลที่เราจะลบ">
        <ul className="list-disc pl-6 space-y-1">
          <li>ประวัติข้อความและไฟล์แนบจากการสนทนาผ่าน Messenger</li>
          <li>ชื่อ รูปโปรไฟล์ และรหัสผู้ใช้เฉพาะเพจ (Page-Scoped ID) ที่เราบันทึกไว้</li>
          <li>ข้อมูลติดต่อที่คุณเคยแจ้งไว้ เช่น ชื่อ เบอร์โทรศัพท์ จากแบบฟอร์มหรือการสนทนา</li>
        </ul>
      </LegalSection>

      <LegalSection heading="วิธีขอลบข้อมูล (เลือกทางใดทางหนึ่ง)">
        <div className="rounded-lg border border-gray-200 p-4 space-y-2">
          <p className="font-semibold text-gray-900">ทางที่ 1: ส่งอีเมล</p>
          <p>
            ส่งอีเมลถึง{' '}
            <a
              href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('ขอลบข้อมูลส่วนบุคคล')}`}
              className="text-blue-700 underline"
            >
              {CONTACT.email}
            </a>{' '}
            หัวข้อ &ldquo;ขอลบข้อมูลส่วนบุคคล&rdquo; โดยระบุชื่อที่แสดงบน Facebook ของคุณ
            และเบอร์โทรศัพท์ (ถ้าเคยแจ้งไว้) เพื่อให้เราค้นหาข้อมูลของคุณได้ถูกต้อง
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4 space-y-2">
          <p className="font-semibold text-gray-900">ทางที่ 2: ส่งข้อความทาง Messenger</p>
          <p>
            ส่งข้อความ &ldquo;ขอลบข้อมูล&rdquo; มาที่เพจของเราผ่าน{' '}
            <a href={CONTACT.messengerUrl} className="text-blue-700 underline" rel="noopener noreferrer">
              {CONTACT.messengerUrl}
            </a>{' '}
            ทีมงานจะยืนยันตัวตนจากบัญชีที่ส่งข้อความ
          </p>
        </div>
      </LegalSection>

      <LegalSection heading="ขั้นตอนหลังได้รับคำขอ">
        <ol className="list-decimal pl-6 space-y-1">
          <li>เราตอบรับคำขอและอาจขอข้อมูลเพิ่มเพื่อยืนยันว่าคุณเป็นเจ้าของข้อมูล</li>
          <li>เราลบข้อมูลภายใน 30 วันนับจากวันที่ยืนยันตัวตนเรียบร้อย</li>
          <li>เราแจ้งผลให้คุณทราบทางช่องทางที่คุณใช้ติดต่อ</li>
        </ol>
        <p>
          ข้อมูลบางส่วนอาจต้องเก็บไว้ต่อหากกฎหมายกำหนดให้เก็บ
          ซึ่งเราจะแจ้งให้คุณทราบพร้อมเหตุผล
        </p>
      </LegalSection>

      <LegalSection heading="ลบข้อมูลที่อยู่กับ Meta">
        <p>
          ข้อความที่อยู่ใน Messenger ของคุณเองถูกจัดเก็บโดย Meta
          การลบข้อมูลของเรา<strong>ไม่ได้ลบ</strong>ประวัติแชทในบัญชี Facebook ของคุณ
          หากต้องการลบ ให้ลบการสนทนาใน Messenger เอง
          หรือจัดการข้อมูลผ่านการตั้งค่าบัญชี Facebook ของคุณ
        </p>
      </LegalSection>

      <p>
        ดูรายละเอียดการเก็บและใช้ข้อมูลเพิ่มเติมที่{' '}
        <a href="/privacy" className="text-blue-700 underline">
          นโยบายความเป็นส่วนตัว
        </a>
      </p>
      </LegalLanguage>
    </LegalPage>
  );
}

function DeletionEnglish() {
  return (
    <LegalLanguage id="en" lang="en">
      <p>
        You can ask {SITE_NAME} to delete your data at any time, including data we received from your conversations with
        our Facebook Page through Messenger.
      </p>

      <LegalSection heading="What we will delete">
        <ul className="list-disc pl-6 space-y-1">
          <li>Your message history and attachments from Messenger conversations.</li>
          <li>Your name, profile picture and Page-Scoped ID that we stored.</li>
          <li>Contact details you gave us, such as your name and phone number, from forms or conversations.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="How to request deletion (either way)">
        <div className="rounded-lg border border-gray-200 p-4 space-y-2">
          <p className="font-semibold text-gray-900">Option 1: Email</p>
          <p>
            Email{' '}
            <a
              href={`mailto:${CONTACT.email}?subject=${encodeURIComponent('Data deletion request')}`}
              className="text-blue-700 underline"
            >
              {CONTACT.email}
            </a>{' '}
            with the subject &ldquo;Data deletion request&rdquo;. Include the name shown on your Facebook account and
            your phone number (if you gave it to us) so we can find your data.
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 p-4 space-y-2">
          <p className="font-semibold text-gray-900">Option 2: Messenger</p>
          <p>
            Send &ldquo;delete my data&rdquo; to our Page at{' '}
            <a href={CONTACT.messengerUrl} className="text-blue-700 underline" rel="noopener noreferrer">
              {CONTACT.messengerUrl}
            </a>
            . Our team verifies your identity from the account that sent the message.
          </p>
        </div>
      </LegalSection>

      <LegalSection heading="What happens next">
        <ol className="list-decimal pl-6 space-y-1">
          <li>We confirm your request and may ask for more details to verify that the data is yours.</li>
          <li>We delete the data within 30 days after your identity is verified.</li>
          <li>We tell you the result through the channel you used to contact us.</li>
        </ol>
        <p>If the law requires us to keep some data, we will tell you which data and why.</p>
      </LegalSection>

      <LegalSection heading="Data held by Meta">
        <p>
          Messages in your own Messenger are stored by Meta. Deleting your data from our systems{' '}
          <strong>does not</strong> delete the chat history in your Facebook account. To delete it, delete the
          conversation in Messenger yourself or manage your data in your Facebook account settings.
        </p>
      </LegalSection>

      <p>
        For more about how we collect and use data, see our{' '}
        <a href="/privacy#en" className="text-blue-700 underline">
          Privacy Policy
        </a>
        .
      </p>
    </LegalLanguage>
  );
}
