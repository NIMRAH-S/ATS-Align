import React from 'react';

const ModernTemplate = React.forwardRef(({ data }: any, ref: any) => {
  return (
    <div ref={ref} className="bg-white text-gray-900 p-10 mx-auto" style={{ width: '210mm', minHeight: '297mm', fontFamily: "'Inter', sans-serif" }}>
      {/* Header section */}
      <header className="border-b-2 border-gray-800 pb-6 mb-6">
        <h1 className="text-4xl font-bold uppercase tracking-wider mb-2" style={{ color: '#1e3a5f' }}>
          {data.personalInfo?.name || 'Your Name'}
        </h1>
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          {data.personalInfo?.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo?.phone && <span>• {data.personalInfo.phone}</span>}
          {data.personalInfo?.location && <span>• {data.personalInfo.location}</span>}
          {data.personalInfo?.linkedin && <span>• {data.personalInfo.linkedin}</span>}
          {data.personalInfo?.github && <span>• {data.personalInfo.github}</span>}
        </div>
      </header>

      {/* Summary */}
      {data.summary && (
        <section className="mb-6">
          <h2 className="text-xl font-bold uppercase tracking-wide mb-2" style={{ color: '#1e3a5f' }}>Professional Summary</h2>
          <p className="text-sm leading-relaxed text-gray-800">{data.summary}</p>
        </section>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-bold uppercase tracking-wide mb-3 border-b border-gray-200 pb-1" style={{ color: '#1e3a5f' }}>Experience</h2>
          <div className="space-y-4">
            {data.experience.map((exp: any, index: number) => (
              <div key={index}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-gray-900">{exp.role}</h3>
                  <span className="text-sm font-medium text-gray-500">{exp.duration}</span>
                </div>
                <div className="text-sm font-medium text-[#f59e0b] mb-1">{exp.company}</div>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-bold uppercase tracking-wide mb-3 border-b border-gray-200 pb-1" style={{ color: '#1e3a5f' }}>Education</h2>
          <div className="space-y-3">
            {data.education.map((edu: any, index: number) => (
              <div key={index} className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                  <div className="text-sm font-medium text-gray-700">{edu.institution}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-500">{edu.year}</div>
                  {edu.gpa && <div className="text-xs text-gray-500 mt-1">GPA: {edu.gpa}</div>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-6">
        {/* Skills */}
        {data.skills && data.skills.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xl font-bold uppercase tracking-wide mb-3 border-b border-gray-200 pb-1" style={{ color: '#1e3a5f' }}>Skills</h2>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill: string, index: number) => (
                <span key={index} className="text-sm bg-gray-100 text-gray-800 px-2 py-1 rounded">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <section className="mb-6">
            <h2 className="text-xl font-bold uppercase tracking-wide mb-3 border-b border-gray-200 pb-1" style={{ color: '#1e3a5f' }}>Certifications</h2>
            <div className="space-y-2">
              {data.certifications.map((cert: any, index: number) => (
                <div key={index}>
                  <div className="font-semibold text-sm text-gray-900">{cert.name}</div>
                  <div className="text-xs text-gray-600">{cert.issuer} {cert.year ? `• ${cert.year}` : ''}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <section className="mb-6">
          <h2 className="text-xl font-bold uppercase tracking-wide mb-3 border-b border-gray-200 pb-1" style={{ color: '#1e3a5f' }}>Projects</h2>
          <div className="space-y-4">
            {data.projects.map((project: any, index: number) => (
              <div key={index}>
                <div className="flex justify-between items-baseline mb-1">
                  <h3 className="font-bold text-gray-900">{project.title}</h3>
                  {project.link && <span className="text-xs text-blue-600">{project.link}</span>}
                </div>
                {project.techStack && <div className="text-xs font-mono text-gray-500 mb-1">{project.techStack}</div>}
                <p className="text-sm text-gray-700 leading-relaxed">{project.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});

const MinimalistTemplate = React.forwardRef(({ data }: any, ref: any) => {
  return (
    <div ref={ref} className="bg-white text-gray-900 p-12 mx-auto" style={{ width: '210mm', minHeight: '297mm', fontFamily: "'Inter', sans-serif" }}>
      <header className="text-center mb-8">
        <h1 className="text-3xl font-light tracking-widest mb-3">{data.personalInfo?.name || 'Your Name'}</h1>
        <div className="flex justify-center flex-wrap gap-3 text-xs text-gray-500 uppercase tracking-wide">
          {data.personalInfo?.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo?.phone && <span>| {data.personalInfo.phone}</span>}
          {data.personalInfo?.location && <span>| {data.personalInfo.location}</span>}
          {data.personalInfo?.linkedin && <span>| {data.personalInfo.linkedin}</span>}
        </div>
      </header>

      {data.summary && (
        <div className="mb-8 text-center text-sm text-gray-600 leading-loose max-w-3xl mx-auto">
          {data.summary}
        </div>
      )}

      {data.experience && data.experience.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6 text-center">Experience</h2>
          <div className="space-y-6">
            {data.experience.map((exp: any, index: number) => (
              <div key={index} className="grid grid-cols-12 gap-4">
                <div className="col-span-3 text-xs text-gray-500 pt-1 text-right pr-4 border-r border-gray-200">
                  {exp.duration}
                </div>
                <div className="col-span-9 pl-2">
                  <h3 className="font-bold text-gray-900 text-base">{exp.role}</h3>
                  <div className="text-sm text-gray-600 mb-2">{exp.company}</div>
                  <p className="text-sm text-gray-600 leading-relaxed">{exp.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.education && data.education.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6 text-center">Education</h2>
          <div className="space-y-4">
            {data.education.map((edu: any, index: number) => (
              <div key={index} className="grid grid-cols-12 gap-4">
                <div className="col-span-3 text-xs text-gray-500 pt-1 text-right pr-4 border-r border-gray-200">
                  {edu.year}
                </div>
                <div className="col-span-9 pl-2">
                  <h3 className="font-bold text-gray-900">{edu.degree}</h3>
                  <div className="text-sm text-gray-600">{edu.institution} {edu.gpa ? `(GPA: ${edu.gpa})` : ''}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills & Certs */}
      <div className="grid grid-cols-2 gap-8">
        {data.skills && data.skills.length > 0 && (
          <section className="mb-8 text-center">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Skills</h2>
            <div className="text-sm text-gray-700 leading-relaxed">
              {data.skills.join(' • ')}
            </div>
          </section>
        )}

        {data.certifications && data.certifications.length > 0 && (
          <section className="mb-8 text-center">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Certifications</h2>
            <div className="space-y-2">
              {data.certifications.map((cert: any, index: number) => (
                <div key={index} className="text-sm text-gray-700">
                  <span className="font-medium">{cert.name}</span> — {cert.issuer} {cert.year ? `(${cert.year})` : ''}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {data.projects && data.projects.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-6 text-center">Projects</h2>
          <div className="space-y-6">
            {data.projects.map((proj: any, index: number) => (
              <div key={index} className="grid grid-cols-12 gap-4">
                <div className="col-span-3 text-xs text-gray-500 pt-1 text-right pr-4 border-r border-gray-200">
                  {proj.techStack}
                </div>
                <div className="col-span-9 pl-2">
                  <h3 className="font-bold text-gray-900 text-base">{proj.title} {proj.link && <span className="text-xs text-blue-500 ml-2">{proj.link}</span>}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed mt-1">{proj.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});

const CreativeTemplate = React.forwardRef(({ data }: any, ref: any) => {
  return (
    <div ref={ref} className="bg-white text-gray-900 mx-auto flex" style={{ width: '210mm', minHeight: '297mm', fontFamily: "'Poppins', sans-serif" }}>
      {/* Sidebar */}
      <div className="w-1/3 bg-[#1e293b] text-white p-8 flex flex-col">
        <h1 className="text-3xl font-bold mb-2 break-words leading-tight">{data.personalInfo?.name || 'Your Name'}</h1>
        
        <div className="mt-8 space-y-4 text-sm text-gray-300">
          <h3 className="text-white font-semibold uppercase tracking-wider border-b border-white/20 pb-2 mb-4">Contact</h3>
          {data.personalInfo?.email && <div className="break-all">{data.personalInfo.email}</div>}
          {data.personalInfo?.phone && <div>{data.personalInfo.phone}</div>}
          {data.personalInfo?.location && <div>{data.personalInfo.location}</div>}
          {data.personalInfo?.linkedin && <div className="break-all">{data.personalInfo.linkedin}</div>}
        </div>

        {data.education && data.education.length > 0 && (
          <div className="mt-10">
            <h3 className="text-white font-semibold uppercase tracking-wider border-b border-white/20 pb-2 mb-4">Education</h3>
            <div className="space-y-4">
              {data.education.map((edu: any, index: number) => (
                <div key={index} className="text-sm">
                  <div className="font-bold text-white">{edu.degree}</div>
                  <div className="text-gray-400">{edu.institution}</div>
                  <div className="text-xs text-gray-500 mt-1">{edu.year}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.skills && data.skills.length > 0 && (
          <div className="mt-10">
            <h3 className="text-white font-semibold uppercase tracking-wider border-b border-white/20 pb-2 mb-4">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill: string, index: number) => (
                <span key={index} className="bg-white/10 px-2 py-1 rounded text-xs">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="w-2/3 p-8 bg-white">
        {data.summary && (
          <section className="mb-8">
            <h2 className="text-xl font-bold uppercase tracking-wider text-[#1e293b] mb-4 flex items-center gap-2">
              <span className="w-8 h-0.5 bg-[#f59e0b]"></span> Profile
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed">{data.summary}</p>
          </section>
        )}

        {data.experience && data.experience.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold uppercase tracking-wider text-[#1e293b] mb-6 flex items-center gap-2">
              <span className="w-8 h-0.5 bg-[#f59e0b]"></span> Experience
            </h2>
            <div className="space-y-6">
              {data.experience.map((exp: any, index: number) => (
                <div key={index} className="relative pl-6 border-l-2 border-gray-200">
                  <div className="absolute w-3 h-3 bg-[#f59e0b] rounded-full -left-[7px] top-1.5 border-2 border-white"></div>
                  <h3 className="font-bold text-gray-900 text-lg">{exp.role}</h3>
                  <div className="text-sm font-medium text-[#3b82f6] mb-1">{exp.company} <span className="text-gray-400 ml-2 font-normal text-xs">{exp.duration}</span></div>
                  <p className="text-sm text-gray-600 leading-relaxed mt-2 whitespace-pre-wrap">{exp.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.projects && data.projects.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold uppercase tracking-wider text-[#1e293b] mb-6 flex items-center gap-2">
              <span className="w-8 h-0.5 bg-[#f59e0b]"></span> Projects
            </h2>
            <div className="space-y-6">
              {data.projects.map((proj: any, index: number) => (
                <div key={index}>
                  <h3 className="font-bold text-gray-900">{proj.title}</h3>
                  <div className="text-xs text-[#3b82f6] mb-2">{proj.techStack}</div>
                  <p className="text-sm text-gray-600 leading-relaxed">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {data.certifications && data.certifications.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl font-bold uppercase tracking-wider text-[#1e293b] mb-4 flex items-center gap-2">
              <span className="w-8 h-0.5 bg-[#f59e0b]"></span> Certifications
            </h2>
            <div className="space-y-3">
              {data.certifications.map((cert: any, index: number) => (
                <div key={index} className="flex justify-between items-center text-sm">
                  <span className="font-bold text-gray-800">{cert.name}</span>
                  <span className="text-gray-500 text-xs">{cert.issuer} {cert.year}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
});

const ResumeTemplate = React.forwardRef(({ data, templateStyle = 'modern' }: any, ref: any) => {
  if (!data) return null;

  if (templateStyle === 'minimalist') {
    return <MinimalistTemplate ref={ref} data={data} />;
  }
  if (templateStyle === 'creative') {
    return <CreativeTemplate ref={ref} data={data} />;
  }

  return <ModernTemplate ref={ref} data={data} />;
});

export default ResumeTemplate;
