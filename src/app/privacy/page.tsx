import type { Metadata } from 'next';
import LegalPage, { LegalLanguage, LegalSection } from '@/components/LegalPage';
import { COMPANY, COMPANY_ADDRESS, CONTACT } from '@/constants/contact';
import { SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy | นโยบายความเป็นส่วนตัว',
  description: `นโยบายความเป็นส่วนตัวของ ${SITE_NAME} อธิบายข้อมูลที่เราเก็บ วัตถุประสงค์ และสิทธิของคุณ รวมถึงข้อมูลจากการสนทนาผ่าน Facebook Messenger`,
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="นโยบายความเป็นส่วนตัว"
      updatedAt="27 พฤศจิกายน 2569"
      titleEn="Privacy Policy"
      updatedAtEn="27 November 2026"
    >
      <PrivacyEnglish />
      <LegalLanguage id="th" lang="th">
      <p>
        {COMPANY.legalName} ผู้ให้บริการ {SITE_NAME} (&ldquo;เรา&rdquo;) ให้ความสำคัญกับข้อมูลส่วนบุคคลของคุณ
        นโยบายนี้อธิบายว่าเราเก็บข้อมูลอะไร นำไปใช้อย่างไร และคุณมีสิทธิอะไรบ้าง
        ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
      </p>

      <LegalSection heading="1. ข้อมูลที่เราเก็บ">
        <p className="font-semibold text-gray-900">จากการใช้งานเว็บไซต์และแบบฟอร์มติดต่อ</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>ชื่อ-นามสกุล เบอร์โทรศัพท์ และข้อความที่คุณกรอกเมื่อสอบถามหรือนัดชมทรัพย์</li>
          <li>รายการทรัพย์ที่คุณบันทึกไว้เป็นรายการโปรด</li>
        </ul>
        <p className="font-semibold text-gray-900">จากการสนทนาผ่าน Facebook Messenger</p>
        <p>
          เมื่อคุณส่งข้อความถึงเพจ Facebook ของเรา เราได้รับข้อมูลผ่านแพลตฟอร์ม Messenger ของ Meta ดังนี้
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>รหัสผู้ใช้เฉพาะเพจ (Page-Scoped ID) ซึ่ง Meta กำหนดให้</li>
          <li>ชื่อและรูปโปรไฟล์สาธารณะของคุณบน Facebook (ตามที่ Meta อนุญาตให้เข้าถึง)</li>
          <li>เนื้อหาข้อความ รูปภาพ และไฟล์แนบที่คุณส่งมา รวมถึงวันเวลาของการสนทนา</li>
        </ul>
        <p>
          หากผู้ช่วย AI ตอบข้อความของคุณ (ดูหัวข้อ &ldquo;การใช้ AI ตอบข้อความ&rdquo;)
          ข้อมูลที่คุณพิมพ์บอกในการสนทนา เช่น ชื่อ เบอร์โทรศัพท์ อีเมล งบประมาณ และความต้องการ
          อาจถูกบันทึกไว้ในข้อมูลลูกค้าของเราเพื่อให้ทีมงานติดต่อกลับ
        </p>
        <p>
          เราไม่ได้รับและไม่เก็บรหัสผ่าน Facebook ของคุณ
          และไม่ได้รับเบอร์โทรศัพท์ อีเมล หรือข้อมูลส่วนตัวอื่นจาก Facebook
          เว้นแต่คุณพิมพ์แจ้งเราเองในการสนทนา
        </p>
      </LegalSection>

      <LegalSection heading="2. วัตถุประสงค์ในการใช้ข้อมูล">
        <ul className="list-disc pl-6 space-y-1">
          <li>ตอบคำถามและให้คำปรึกษาเรื่องซื้อ ขาย เช่า และสินเชื่ออสังหาริมทรัพย์</li>
          <li>นัดหมายชมทรัพย์และติดต่อกลับตามที่คุณขอ</li>
          <li>จัดการประวัติการสนทนาเพื่อให้ทีมงานให้บริการต่อเนื่องและไม่ต้องถามซ้ำ</li>
          <li>ให้ผู้ช่วย AI ตอบข้อความเบื้องต้นและค้นหาทรัพย์ที่ตรงกับความต้องการของคุณ (ดูหัวข้อ &ldquo;การใช้ AI ตอบข้อความ&rdquo;)</li>
          <li>ปรับปรุงคุณภาพบริการและป้องกันการใช้งานในทางที่ผิด รวมถึงการที่ทีมงานตรวจทานคำตอบของผู้ช่วย AI</li>
        </ul>
        <p>เราไม่ขายข้อมูลของคุณให้บุคคลภายนอก และไม่ใช้ข้อมูลจาก Messenger เพื่อวัตถุประสงค์อื่นนอกเหนือจากที่ระบุไว้</p>
      </LegalSection>

      <LegalSection heading="3. การเปิดเผยข้อมูล">
        <p>เราเปิดเผยข้อมูลเฉพาะในกรณีต่อไปนี้</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            ผู้ให้บริการที่ช่วยเราดำเนินงาน เช่น Meta Platforms (ผู้ให้บริการ Facebook Messenger)
            Google Firebase (ผู้ให้บริการจัดเก็บข้อมูลและโครงสร้างพื้นฐานของระบบ)
            และ Google Cloud Vertex AI ซึ่งให้บริการโมเดล Gemini ที่ช่วยร่างคำตอบอัตโนมัติ
          </li>
          <li>ทีมงานของ {SITE_NAME} ที่มีหน้าที่ตอบข้อความและดูแลลูกค้า</li>
          <li>หน่วยงานรัฐเมื่อกฎหมายกำหนด</li>
        </ul>
      </LegalSection>

      <LegalSection heading="การใช้ AI ตอบข้อความ">
        <p>
          เมื่อคุณส่งข้อความถึงเพจ Facebook ของเรา ผู้ช่วย AI อาจตอบกลับโดยอัตโนมัติ
          ผู้ช่วยนี้ใช้โมเดล Gemini ผ่านบริการ Google Cloud Vertex AI ค้นหาและแนะนำทรัพย์จากฐานข้อมูลของเรา
          โดยจะแจ้งให้คุณทราบในการตอบครั้งแรกว่าเป็นผู้ช่วย AI
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            ข้อมูลที่ส่งให้ AI ประมวลผลคือเนื้อหาข้อความล่าสุดของการสนทนา
            ระบบกรองเบอร์โทรศัพท์ อีเมล และเลขประจำตัวออกก่อนส่งให้ AI
            และเราไม่ส่งชื่อ รูปโปรไฟล์ หรือรหัสผู้ใช้ของคุณบน Facebook ให้ AI
            รูปภาพและไฟล์แนบที่คุณส่งมาให้ทีมงานดูแล ไม่ได้ส่งให้ AI
          </li>
          <li>
            เมื่อคุณบอกชื่อ เบอร์โทรศัพท์ อีเมล งบประมาณ หรือความต้องการ ระบบอาจบันทึกข้อมูลนั้นไว้ในข้อมูลลูกค้าของเรา
            และเมื่อคุณขอนัดชมทรัพย์ ผู้ช่วย AI จะส่งคำขอนัดหมายให้ทีมงานยืนยัน
            โดยไม่ยืนยันเวลานัดหมายเอง
          </li>
          <li>
            ผู้ช่วย AI อาจบอกราคาโดยประมาณสำหรับทรัพย์ที่ไม่ได้แสดงราคาบนเว็บไซต์
            ราคาจริงให้เป็นไปตามที่ทีมงานแจ้ง
          </li>
          <li>คำตอบของ AI อาจไม่ถูกต้องครบถ้วน ราคา ความว่างของทรัพย์ และการนัดหมายต้องได้รับการยืนยันจากทีมงาน</li>
          <li>
            คุณขอคุยกับเจ้าหน้าที่ได้ทุกเมื่อ โดยพิมพ์แจ้งในการสนทนา
            ทีมงานสามารถหยุดการตอบอัตโนมัติและเข้ามาตอบแทนได้
          </li>
          <li>เราไม่ใช้ AI ตัดสินใจที่มีผลทางกฎหมายหรือผลกระทบสำคัญต่อคุณ</li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. ระยะเวลาเก็บรักษา">
        <p>
          เราเก็บข้อมูลเท่าที่จำเป็นต่อการให้บริการและตามที่กฎหมายกำหนด
          และจะลบหรือทำให้ไม่สามารถระบุตัวตนได้เมื่อหมดความจำเป็น
          หรือเมื่อคุณขอให้ลบข้อมูล
        </p>
      </LegalSection>

      <LegalSection heading="5. การรักษาความปลอดภัย">
        <p>
          เราจำกัดสิทธิ์การเข้าถึงข้อมูลเฉพาะผู้ดูแลระบบที่ได้รับอนุญาต
          ใช้การเชื่อมต่อแบบเข้ารหัส (HTTPS) และเก็บรหัสลับของระบบแยกจากโค้ดโปรแกรม
        </p>
      </LegalSection>

      <LegalSection heading="6. สิทธิของคุณ">
        <p>คุณมีสิทธิตามกฎหมาย ได้แก่</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>ขอเข้าถึงและขอรับสำเนาข้อมูลของคุณ</li>
          <li>ขอแก้ไขข้อมูลให้ถูกต้อง</li>
          <li>ขอลบหรือทำลายข้อมูล</li>
          <li>ขอระงับหรือคัดค้านการใช้ข้อมูล</li>
          <li>ถอนความยินยอมได้ทุกเมื่อ โดยไม่กระทบการใช้ข้อมูลก่อนหน้านั้น</li>
        </ul>
        <p>
          วิธีขอลบข้อมูลดูได้ที่หน้า{' '}
          <a href="/data-deletion" className="text-blue-700 underline">
            การขอลบข้อมูล
          </a>
        </p>
      </LegalSection>

      <LegalSection heading="7. การเปลี่ยนแปลงนโยบาย">
        <p>
          เราอาจปรับปรุงนโยบายนี้เป็นครั้งคราว
          โดยจะแสดงวันที่อัปเดตล่าสุดไว้ที่ส่วนบนของหน้านี้
        </p>
      </LegalSection>

      <LegalSection heading="8. ติดต่อเรา">
        <p>
          หากมีคำถามเกี่ยวกับนโยบายนี้หรือต้องการใช้สิทธิของคุณ ติดต่อได้ที่
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            อีเมล:{' '}
            <a href={`mailto:${CONTACT.email}`} className="text-blue-700 underline">
              {CONTACT.email}
            </a>
          </li>
          <li>
            Messenger:{' '}
            <a href={CONTACT.messengerUrl} className="text-blue-700 underline" rel="noopener noreferrer">
              {CONTACT.messengerUrl}
            </a>
          </li>
          <li>
            ผู้ให้บริการ: {COMPANY.legalName} (ทะเบียนนิติบุคคลเลขที่ {COMPANY.registrationNumber})
          </li>
          <li>
            ที่อยู่: {COMPANY_ADDRESS}
          </li>
        </ul>
      </LegalSection>
      </LegalLanguage>
    </LegalPage>
  );
}

function PrivacyEnglish() {
  return (
    <LegalLanguage id="en" lang="en">
      <p>
        SPS Property Solution Co., Ltd., the operator of {SITE_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), cares about your
        personal data. This policy explains what data we collect, how we use it and what rights you have under
        Thailand&rsquo;s Personal Data Protection Act B.E. 2562 (PDPA).
      </p>

      <LegalSection heading="1. Data we collect">
        <p className="font-semibold text-gray-900">From our website and contact forms</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Your name, phone number and the message you write when you ask about or book a viewing of a property.</li>
          <li>The properties you save as favorites.</li>
        </ul>
        <p className="font-semibold text-gray-900">From Facebook Messenger conversations</p>
        <p>When you message our Facebook Page, we receive the following through Meta&rsquo;s Messenger Platform:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Your Page-Scoped ID, assigned by Meta.</li>
          <li>Your public Facebook name and profile picture (as Meta allows us to access them).</li>
          <li>
            The text, pictures and attachments you send, and the date and time of the conversation. If you message us
            from one of our ads, Meta also sends a reference to that ad or post, so we know which property you are asking
            about.
          </li>
        </ul>
        <p>
          If our AI assistant answers you (see &ldquo;AI replies&rdquo;), details you type in the conversation, such as
          your name, phone number, email, budget and needs, may be saved in our customer records so our team can contact
          you.
        </p>
        <p>
          We never receive or store your Facebook password, and we do not receive your phone number, email or other
          personal data from Facebook unless you type it to us in the conversation.
        </p>
      </LegalSection>

      <LegalSection heading="2. How we use your data">
        <ul className="list-disc pl-6 space-y-1">
          <li>To answer your questions and advise you on buying, selling, renting and home loans.</li>
          <li>To arrange property viewings and contact you back when you ask.</li>
          <li>To keep the conversation history so our team can continue helping you without asking again.</li>
          <li>To let our AI assistant give first answers and find properties that match your needs (see &ldquo;AI replies&rdquo;).</li>
          <li>To improve our service and prevent misuse, including staff review of the AI assistant&rsquo;s answers.</li>
        </ul>
        <p>We do not sell your data, and we do not use Messenger data for any purpose other than those listed here.</p>
      </LegalSection>

      <LegalSection heading="3. Sharing">
        <p>We share data only in these cases:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Service providers that help us operate: Meta Platforms (provider of Facebook Messenger), Google Firebase (data
            storage and system infrastructure) and Google Cloud Vertex AI, which provides the Gemini model that helps draft
            automatic replies.
          </li>
          <li>Our own {SITE_NAME} staff who answer messages and look after customers.</li>
          <li>Government authorities when required by law.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="AI replies">
        <p>
          When you message our Facebook Page, an AI assistant may reply automatically. It uses the Gemini model through
          Google Cloud Vertex AI to search and suggest properties from our own listings, and it tells you in its first
          reply that it is an AI assistant.
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            The AI processes the recent text of the conversation. Phone numbers, email addresses and ID numbers are
            filtered out before the text is sent to the AI, and we never send your Facebook name, profile picture or user
            ID to the AI. Pictures and attachments you send are handled by our staff and are not sent to the AI.
          </li>
          <li>
            When you share your name, phone number, email, budget or needs, the system may save them in our customer
            records. When you ask for a viewing, the AI sends an appointment request to our team to confirm; it never
            confirms a time by itself.
          </li>
          <li>
            The AI may give an approximate price for a property whose price is not shown on our website. The actual price
            is the one our team confirms.
          </li>
          <li>AI answers may be wrong or incomplete. Prices, availability and appointments must be confirmed by our team.</li>
          <li>
            You can ask to talk to a person at any time by saying so in the chat. Our team can stop automatic replies and
            answer you directly.
          </li>
          <li>We do not use AI to make decisions that have legal or similarly significant effects on you.</li>
        </ul>
      </LegalSection>

      <LegalSection heading="4. Retention">
        <p>
          We keep data only as long as needed to provide our service and as required by law. We delete or anonymize it
          when it is no longer needed, or when you ask us to delete it.
        </p>
      </LegalSection>

      <LegalSection heading="5. Security">
        <p>
          Access to data is limited to authorized administrators. We use encrypted connections (HTTPS) and keep system
          secrets separate from the program code.
        </p>
      </LegalSection>

      <LegalSection heading="6. Your rights">
        <p>Under the law you have the right to:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Access and get a copy of your data.</li>
          <li>Correct your data.</li>
          <li>Have your data deleted or destroyed.</li>
          <li>Restrict or object to the use of your data.</li>
          <li>Withdraw your consent at any time, without affecting use of the data before that.</li>
        </ul>
        <p>
          See how to request deletion on our{' '}
          <a href="/data-deletion#en" className="text-blue-700 underline">
            data deletion page
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection heading="7. Changes to this policy">
        <p>We may update this policy from time to time. The date of the latest update is shown at the top of this page.</p>
      </LegalSection>

      <LegalSection heading="8. Contact us">
        <p>For questions about this policy or to use your rights, contact us:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>
            Email:{' '}
            <a href={`mailto:${CONTACT.email}`} className="text-blue-700 underline">
              {CONTACT.email}
            </a>
          </li>
          <li>
            Messenger:{' '}
            <a href={CONTACT.messengerUrl} className="text-blue-700 underline" rel="noopener noreferrer">
              {CONTACT.messengerUrl}
            </a>
          </li>
          <li>
            Operator: SPS Property Solution Co., Ltd. ({COMPANY.legalName}), company registration no.{' '}
            {COMPANY.registrationNumber}
          </li>
          <li>Address: {COMPANY_ADDRESS}, Thailand</li>
        </ul>
      </LegalSection>
    </LegalLanguage>
  );
}
