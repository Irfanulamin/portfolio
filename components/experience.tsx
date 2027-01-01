/* eslint-disable @next/next/no-img-element -- small, already sized files that must keep the design's exact markup */
import { experience } from "@/content";

export function Experience() {
  return (
    <section className="row" id="experience">
      <h2>{experience.title}</h2>
      <div className="jobs">
        {experience.jobs.map((job) => (
          <div className="job" key={job.company}>
            <div className="logo">
              <img draggable={false} alt={`${job.company} logo`} src={job.logo} />
              <img draggable={false} className="col" alt="" src={job.logoColor} />
            </div>
            <div>
              <div className="top">
                <div>
                  <h3>{job.company}</h3>
                  <small>{job.role}</small>
                </div>
                <small>
                  {job.when}
                  <br />
                  {job.where}
                </small>
              </div>
              <p>{job.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
