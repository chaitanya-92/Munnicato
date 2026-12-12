;(function({cards}){
const skill=(...a)=>cards('Exam',...a)
skill('check','Accuracy under pressure','Circle the quantity requested mentally. Estimate the answer, solve, then verify its sign and unit before submitting.','Say what the answer must measure.',[
['Price ₹800, discount 25%. What is the amount saved?','₹200','₹600','₹1,000','₹25','The request is savings, so take one quarter of ₹800. ₹600 is the selling price.'],
['Travel time is 1.5 hours. Give the answer in minutes.','90','150','60','105','Multiply hours by 60. The decimal .5 is half an hour.'],
['Which is NOT a factor of 36?','8','4','6','9','Notice the negative. Only 8 leaves a remainder.']])
skill('select','Question selection','Scan for a clear first step. In a first pass, finish familiar items and flag unclear ones before they consume the time budget.','Compare the number of accessible marks with the work left.',[
['With one minute left and equal marks, what is the fastest reliable choice if you know all these methods?','25% of 480','A new six-clue puzzle','An unread long passage','A large case split','Divide by four to earn a quick mark. The others have setup costs.'],
['Your first-pass limit is 40 seconds. After 40 seconds no method is clear. Several quick items remain. What fits the plan?','Flag this and move on','Stay for three more minutes','Submit the entire test','Restart the test','The question has reached your chosen limit. Preserve time for accessible items.'],
['A solved seating diagram answers three remaining items directly. What should you use next?','The completed diagram','A fresh puzzle','A new passage','A blank sheet to redraw it','The setup is already complete. Reuse it before switching context.']])
skill('reject','Fast option checks','Use a necessary property such as parity, last digit or size to eliminate choices before doing a full calculation.','One failed requirement rules a choice out.',[
['What is 49 × 51?','2499','2501','2510','2490','The product ends in 9. Or use 50² − 1.'],
['What is 23 × 17?','391','392','399','385','3 × 7 ends in 1. Only 391 matches.'],
['Pick 12.5% of 640.','80','8','800','640','12.5% is ⅛. The result must be near 10% of 640, which is 64.']])
skill('shift','Switch between skills','Pause for one breath. Name the new task and its rule. Solve from the new prompt without carrying the old rule across.','Reset the rule whenever the task changes.',[
['First halve 48. Then give the letter in that position.','X','Y','W','L','48 ÷ 2 = 24. One before Y is X.'],
['Start with the position of J. Square it.','100','20','25','81','J is 10. Switch to arithmetic and square 10.'],
['Take 25% of 80, then move back 3 places from that alphabet position.','Q','R','T','W','One quarter of 80 is 20. Subtract 3 to get Q at 17.']])
skill('repairmiss','Correct a mistake','Identify the first wrong step. Name the cause and solve a related item from scratch before returning to the original.','Record the broken rule, then check the repair on another example.',[
['A student writes 19² = 400 − 1. Which repair is valid?','400 − 40 + 1','400 − 20','400 + 1','400 − 2','Use (20 − 1)². The middle term is −2 × 20 × 1.'],
['A student used 80 as the base for a price cut from 100 to 80. Correct percentage decrease?','20%','25%','80%','10%','The original is the base. Divide the fall of 20 by 100.'],
['A student used 26 − 8 for the opposite of H. What was missed?','The positions sum to 27','H is ninth','Use 25 as the sum','Repeat H','A and Z are 1 and 26. H pairs with S at 19.']])
skill('focus','Ignore distractions','Identify the requested unit. Retain only values that contribute to it, and ignore unrelated numbers.','Ask which information changes the answer.',[
['A shop with 3 branches sold 8 pens at ₹12 each in one branch. What did those 8 pens earn?','₹96','₹288','₹36','₹24','The sale covers eight pens. Multiply 8 by 12. Branch count is irrelevant.'],
['A 40-seat bus travels 60 km in 2 hours with 25 passengers. Average speed?','30 km/h','20 km/h','25 km/h','120 km/h','Distance divided by time is 60 ÷ 2. Seats and passengers are irrelevant.'],
['A 10-page booklet costs ₹35. Four copies are sold. Revenue?','₹140','₹350','₹40','₹1,400','Only the unit price and copies sold matter.']])
skill('confidence','Calibrate confidence','Before revealing the solution, mark a guess if you cannot justify the answer. Revisit lucky correct guesses as well as errors.','Explain why your answer works and why the closest alternative fails.',[
['You chose the correct answer by guessing. What is the best next check?','Solve a new example without hints','Mark the skill mastered','Count it as two wins','Reread only the answer letter','A different example separates method recall from a lucky answer.'],
['Two choices remain and you cannot justify either one. What should your practice log record?','Uncertain even if correct','Fully mastered','No time spent','Question invalid','Mark uncertainty before seeing the key. This makes review more useful.'],
['Which is stronger evidence of recall?','Explaining an unseen example next week','Recognising yesterday’s answer letter','Copying a solution today','Repeating a visible formula','Delayed retrieval and a different example give you a better check.']])
})(Tutor)

