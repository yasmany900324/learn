# Entrevista en inglés (Outlier)

Las diez preguntas que practiqué para la entrevista automática de Outlier («Latin American SWE Interview») y mis respuestas finales, para repasarlas en voz alta.

## 1. Tell me about yourself and your experience as a developer.

> I'm a software engineer with more than eight years of experience in software development. I've worked with frameworks like Symfony, Next.js and Angular, plus Node.js, and Java with Spring Boot.

## 2. How would you find the largest number in a list?

> To find the largest number in a list, I first store the first element in a variable as the current largest number. Then I loop through the list, and if I find a number bigger than the one in the variable, I update the variable. When the loop finishes, the variable holds the largest number. If the list is empty, I return null or an error saying the list has no values. I don't return zero, because the list could contain only negative numbers.

## 3. Tell me about a difficult bug you fixed.

> A difficult bug I solved was a timeout when users downloaded large reports in CSV format. The client's server had a five-minute timeout, so when the report took longer than that, the server returned a timeout error. To fix it, we made the report generation asynchronous. First, the front end sends a request to start generating the report. The server starts a process in the background that queries Camunda and the database, processes all the data and returns a process ID. Then the front end starts polling the server for the status of the process. When the process finishes, the front end makes another request to the endpoint that returns the report itself and starts the CSV download, and the server marks the process as finished. As a result, users can download large reports without timeouts.

## 4. Tell me about a project you're proud of.

> One project I'm proud of is a system that helps citizens report problems in their area and track the status of their procedures. My role was project manager. It was a prototype we built to present to the municipal government of Maldonado. The main challenge was creating a chatbot that could interact with citizens and capture the problem they want to report or the procedure they want to start. I used Claude Code to help me review the code and design the architecture. The result was a working prototype deployed on Netlify, which we presented to the municipal government of Maldonado.

## 5. How do you make sure your code is high quality?

> To make sure my code is high quality, I always add automated tests and end-to-end tests to my projects. We also do code reviews on every pull request. This matters because high-quality code leads to reliable, working software.

## 6. Why do you want to work with us?

> I want to work with you because I enjoy solving programming problems, and I'd like to gain experience helping improve AI agents. I also think my background in software development can add real value to your projects.

## 7. How do you handle tight deadlines?

> When I have a tight deadline, I first break my work into tasks and sort them by priority. Then I focus on the tasks with the highest priority. I also let my team know early if something might be delayed, or if I need help, so we can make the necessary adjustments.

## 8. Tell me about a time you made a mistake at work.

> Once, I was in charge of deploying a version we were working on to an internal server so the QA team could test it. I forgot to override a configuration property that updates the database schema. It was set to true, so the database in that environment was reset, and we lost a lot of internal test data. I learned to always review any properties that could trigger unwanted actions before a deploy, and now I use a checklist before every deploy.

## 9. How would you explain a technical concept to someone who isn't technical?

> First, I make sure we're on the same page. Then I explain the concept in simple, non-technical language, using words the person already knows. Finally, to check if they understood, I ask a few questions about what I explained.

## 10. What's your biggest strength as a developer?

> My biggest strength is problem-solving. When I face a problem, I first try to understand its root cause, and then I look for the most efficient way to solve it. For example, in one project we had a timeout issue when downloading large reports. I found the root cause, we analyzed the possible solutions, and we chose the one that best fit the project's conditions. In the end, users could download large reports without errors.

## Si no me acuerdo de un ejemplo

Si me preguntan por algo que no recuerdo (por ejemplo, un desacuerdo con un compañero), puedo decir: "I can't recall a big disagreement, but here's a small one..." y contar algo chico.

## Errores que se repitieron
- **Sin "the":** "in software development", no "in the software development".
- **La "s" con he, she o it:** "the user starts", "the server finishes", "it processes".
- **Plural sin "s" en el verbo:** "all projects need", no "needs".
- **Ask y do, no make:** "I ask questions" y "we do code reviews".
- **Después de enjoy va -ing:** "I enjoy solving problems".
- **Pasado de choose:** "we chose".
- **Polling, no pooling.**
- **Its, no it:** "its root cause".
- **Pausas:** si necesito pensar, hago una pausa en silencio en vez de decir "uh" o repetir "the the".
- **Orden de cada respuesta:** problema, causa, solución y resultado. Cerrar siempre con el resultado.
